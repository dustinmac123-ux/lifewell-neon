import { useCallback, useEffect, useRef, useState } from 'react';
import {
  appendLogEntry,
  applyAction,
  createGame,
  getUnitViews,
  LOG_SETTLE_MS,
  restartGame,
  type Game,
  type GameAction,
  type GameLogEntry,
} from './game';
import type { Setup } from './formats';
import { loadStore, saveStore, UNDO_LIMIT, type Prefs, type StoredState } from './storage';
import { HomeScreen } from './screens/HomeScreen';
import { GameScreen } from './screens/GameScreen';

type View = 'home' | 'game';

type PendingLogTask = {
  timer: number;
  gameId: string;
  build: (currentGame: Game) => Omit<GameLogEntry, 'id' | 'at'> | null;
};

function signed(value: number): string {
  return value > 0 ? `+${value}` : `−${Math.abs(value)}`;
}

const EXTRA_LABELS = {
  energy: 'energy',
  experience: 'experience',
  rad: 'rad',
} as const;

export default function App() {
  const [store, setStore] = useState<StoredState>(() => loadStore());
  // Handlers read from storeRef so rapid taps accumulate accurately before React re-renders.
  const storeRef = useRef(store);
  const [view, setView] = useState<View>(() => (store.active ? 'game' : 'home'));
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const pendingLogsRef = useRef<Map<string, PendingLogTask>>(new Map());

  const commit = useCallback((next: StoredState) => {
    storeRef.current = next;
    setStore(next);
  }, []);

  const clearPendingLogs = useCallback(() => {
    for (const task of pendingLogsRef.current.values()) {
      window.clearTimeout(task.timer);
    }
    pendingLogsRef.current.clear();
  }, []);

  const flushPendingLog = useCallback(
    (key: string) => {
      const task = pendingLogsRef.current.get(key);
      if (!task) return;
      window.clearTimeout(task.timer);
      pendingLogsRef.current.delete(key);

      const current = storeRef.current;
      const active = current.active;
      if (!active || active.game.id !== task.gameId) return;

      const entry = task.build(active.game);
      if (!entry) return;
      const loggedGame = appendLogEntry(active.game, entry);
      commit({ ...current, active: { ...active, game: loggedGame } });
    },
    [commit],
  );

  const schedulePendingLog = useCallback(
    (
      key: string,
      gameId: string,
      build: (currentGame: Game) => Omit<GameLogEntry, 'id' | 'at'> | null,
    ) => {
      const existing = pendingLogsRef.current.get(key);
      if (existing) window.clearTimeout(existing.timer);
      const timer = window.setTimeout(() => flushPendingLog(key), LOG_SETTLE_MS);
      pendingLogsRef.current.set(key, { timer, gameId, build });
    },
    [flushPendingLog],
  );

  // Flush any pending settled log entries if the tab is hidden or closed so moves aren't lost.
  useEffect(() => {
    const flushAll = () => {
      for (const key of Array.from(pendingLogsRef.current.keys())) {
        flushPendingLog(key);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushAll();
    };
    window.addEventListener('pagehide', flushAll);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushAll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [flushPendingLog]);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
      clearPendingLogs();
    },
    [clearPendingLogs],
  );

  const notify = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2000);
  }, []);

  const haptic = useCallback((ms = 6) => {
    if (!storeRef.current.prefs.haptics) return;
    try {
      navigator.vibrate?.(ms);
    } catch {
      // Vibration is best-effort.
    }
  }, []);

  const queueDelayedLog = useCallback(
    (beforeGame: Game, afterGame: Game, action: GameAction) => {
      const gameId = afterGame.id;

      if (action.type === 'life') {
        const key = `life:${action.target.kind}:${action.target.index}`;
        const existing = pendingLogsRef.current.get(key);
        const beforeView = getUnitViews(beforeGame).find(
          (u) => u.kind === action.target.kind && u.index === action.target.index,
        );
        if (!beforeView) return;
        const baseline = beforeView.life;
        const build =
          existing?.build ??
          ((currentGame: Game) => {
            const view = getUnitViews(currentGame).find(
              (u) => u.kind === action.target.kind && u.index === action.target.index,
            );
            if (!view) return null;
            const net = view.life - baseline;
            if (net === 0) return null;
            return {
              kind: net > 0 ? 'life-gain' : 'life-loss',
              actor: view.displayName,
              color: view.color,
              text: `${signed(net)} life`,
              total: view.life,
            };
          });
        schedulePendingLog(key, gameId, build);
        return;
      }

      if (action.type === 'poison') {
        const key = `poison:${action.target.kind}:${action.target.index}`;
        const existing = pendingLogsRef.current.get(key);
        const beforeView = getUnitViews(beforeGame).find(
          (u) => u.kind === action.target.kind && u.index === action.target.index,
        );
        if (!beforeView) return;
        const baseline = beforeView.poison;
        const build =
          existing?.build ??
          ((currentGame: Game) => {
            const view = getUnitViews(currentGame).find(
              (u) => u.kind === action.target.kind && u.index === action.target.index,
            );
            if (!view) return null;
            const net = view.poison - baseline;
            if (net === 0) return null;
            return {
              kind: 'poison',
              actor: view.displayName,
              color: view.color,
              text: `${signed(net)} poison`,
              total: view.poison,
            };
          });
        schedulePendingLog(key, gameId, build);
        return;
      }

      if (action.type === 'commander') {
        const key = `cmdr:${action.target.kind}:${action.target.index}:${action.commanderId}`;
        const existing = pendingLogsRef.current.get(key);
        const beforeView = getUnitViews(beforeGame).find(
          (u) => u.kind === action.target.kind && u.index === action.target.index,
        );
        if (!beforeView) return;
        const baseline = beforeView.incoming[action.commanderId] ?? 0;
        const build =
          existing?.build ??
          ((currentGame: Game) => {
            const view = getUnitViews(currentGame).find(
              (u) => u.kind === action.target.kind && u.index === action.target.index,
            );
            const source = view?.sources.find((s) => s.id === action.commanderId);
            if (!view || !source) return null;
            const nowVal = view.incoming[action.commanderId] ?? 0;
            const net = nowVal - baseline;
            if (net === 0) return null;
            const fromLabel = source.hasPartner
              ? `${source.ownerName} (${source.slot === 0 ? 'first commander' : 'partner'})`
              : source.ownerName;
            return {
              kind: 'commander',
              actor: view.displayName,
              color: view.color,
              text: `${signed(net)} cmdr from ${fromLabel}`,
              total: nowVal,
            };
          });
        schedulePendingLog(key, gameId, build);
        return;
      }

      if (action.type === 'extra') {
        const key = `extra:${action.playerIndex}:${action.field}`;
        const existing = pendingLogsRef.current.get(key);
        const beforePlayer = beforeGame.players[action.playerIndex];
        if (!beforePlayer) return;
        const baseline = beforePlayer[action.field];
        const build =
          existing?.build ??
          ((currentGame: Game) => {
            const player = currentGame.players[action.playerIndex];
            if (!player) return null;
            const nowVal = player[action.field];
            const net = nowVal - baseline;
            if (net === 0) return null;
            return {
              kind: 'extra',
              actor: player.name,
              color: player.color,
              text: `${signed(net)} ${EXTRA_LABELS[action.field]}`,
              total: nowVal,
            };
          });
        schedulePendingLog(key, gameId, build);
        return;
      }

      if (action.type === 'addCustomToken') {
        const afterPlayer = afterGame.players[action.playerIndex];
        const created = afterPlayer?.customTokens[afterPlayer.customTokens.length - 1];
        if (!afterPlayer || !created) return;
        const tokenId = created.id;
        const key = `token:${action.playerIndex}:${tokenId}`;
        schedulePendingLog(key, gameId, (currentGame) => {
          const player = currentGame.players[action.playerIndex];
          const token = player?.customTokens.find((t) => t.id === tokenId);
          if (!player || !token) return null;
          return {
            kind: 'token',
            actor: player.name,
            color: player.color,
            text: `Created ${token.name} token`,
            total: token.count,
          };
        });
        return;
      }

      if (action.type === 'customToken') {
        const key = `token:${action.playerIndex}:${action.tokenId}`;
        const existing = pendingLogsRef.current.get(key);
        const beforePlayer = beforeGame.players[action.playerIndex];
        const beforeToken = beforePlayer?.customTokens.find((t) => t.id === action.tokenId);
        if (!beforePlayer || !beforeToken) return;
        const baseline = beforeToken.count;
        const build =
          existing?.build ??
          ((currentGame: Game) => {
            const player = currentGame.players[action.playerIndex];
            const token = player?.customTokens.find((t) => t.id === action.tokenId);
            if (!player || !token) return null;
            const net = token.count - baseline;
            if (net === 0) return null;
            return {
              kind: 'token',
              actor: player.name,
              color: player.color,
              text: `${signed(net)} ${token.name}`,
              total: token.count,
            };
          });
        schedulePendingLog(key, gameId, build);
        return;
      }

      if (action.type === 'renameCustomToken') {
        const key = `token:${action.playerIndex}:${action.tokenId}`;
        const existing = pendingLogsRef.current.get(key);
        if (existing) {
          // Still settling creation/count — keep the same timer so the settled entry uses the new name.
          schedulePendingLog(key, gameId, existing.build);
          return;
        }
        const beforePlayer = beforeGame.players[action.playerIndex];
        const beforeToken = beforePlayer?.customTokens.find((t) => t.id === action.tokenId);
        if (!beforePlayer || !beforeToken) return;
        const prevName = beforeToken.name;
        schedulePendingLog(`rename:${action.playerIndex}:${action.tokenId}`, gameId, (currentGame) => {
          const player = currentGame.players[action.playerIndex];
          const token = player?.customTokens.find((t) => t.id === action.tokenId);
          if (!player || !token || token.name === prevName) return null;
          return {
            kind: 'token',
            actor: player.name,
            color: player.color,
            text: `Renamed ${prevName} → ${token.name}`,
          };
        });
        return;
      }

      if (action.type === 'removeCustomToken') {
        const tokenKey = `token:${action.playerIndex}:${action.tokenId}`;
        const existing = pendingLogsRef.current.get(tokenKey);
        if (existing) {
          // If the token was just created/adjusted within the settle window and then deleted,
          // cancel the pending count log so we don't emit stale entries.
          window.clearTimeout(existing.timer);
          pendingLogsRef.current.delete(tokenKey);
        }
        const beforePlayer = beforeGame.players[action.playerIndex];
        const beforeToken = beforePlayer?.customTokens.find((t) => t.id === action.tokenId);
        if (!beforePlayer || !beforeToken) return;
        const removedName = beforeToken.name;
        schedulePendingLog(`remove:${action.playerIndex}:${action.tokenId}`, gameId, (currentGame) => {
          const player = currentGame.players[action.playerIndex];
          if (!player) return null;
          // If Undo brought the token back before the settle timer fired, don't log removal.
          if (player.customTokens.some((t) => t.id === action.tokenId)) return null;
          return {
            kind: 'token',
            actor: player.name,
            color: player.color,
            text: `Removed ${removedName} token`,
          };
        });
        return;
      }

      if (action.type === 'addPartner') {
        const owner = afterGame.players.find((p) => p.id === action.ownerId);
        if (!owner) return;
        schedulePendingLog(`partner:${action.ownerId}`, gameId, (currentGame) => {
          const currentOwner = currentGame.players.find((p) => p.id === action.ownerId);
          if (!currentOwner || currentOwner.commanders.length < 2) return null;
          return {
            kind: 'partner',
            actor: currentOwner.name,
            color: currentOwner.color,
            text: 'Added partner commander track',
          };
        });
      }
    },
    [schedulePendingLog],
  );

  const perform = useCallback(
    (action: GameAction) => {
      const current = storeRef.current;
      const active = current.active;
      if (!active) return;
      const beforeGame = active.game;
      const result = applyAction(beforeGame, action);
      if (!result.changed) return;
      const undo = [...active.undo, { label: result.label, game: beforeGame }].slice(-UNDO_LIMIT);
      commit({ ...current, active: { game: result.game, undo } });
      queueDelayedLog(beforeGame, result.game, action);
      haptic();
      notify(result.label);
    },
    [commit, queueDelayedLog, haptic, notify],
  );

  const logEvent = useCallback(
    (entry: Omit<GameLogEntry, 'id' | 'at'>) => {
      const current = storeRef.current;
      const active = current.active;
      if (!active) return;
      const loggedGame = appendLogEntry(active.game, entry);
      commit({ ...current, active: { ...active, game: loggedGame } });
      haptic();
      notify(entry.text);
    },
    [commit, haptic, notify],
  );

  const undo = useCallback(() => {
    const current = storeRef.current;
    const active = current.active;
    if (!active || active.undo.length === 0) return;
    const entry = active.undo[active.undo.length - 1];
    commit({
      ...current,
      active: { game: entry.game, undo: active.undo.slice(0, -1) },
    });
    haptic(10);
    notify(`Undid: ${entry.label}`);
  }, [commit, haptic, notify]);

  const startGame = useCallback(
    (setup: Setup) => {
      window.clearTimeout(toastTimer.current);
      clearPendingLogs();
      commit({
        ...storeRef.current,
        setup,
        active: { game: createGame(setup), undo: [] },
      });
      setView('game');
      setToast(null);
    },
    [commit, clearPendingLogs],
  );

  const updateSetup = useCallback(
    (setup: Setup) => {
      commit({ ...storeRef.current, setup });
    },
    [commit],
  );

  const updatePrefs = useCallback(
    (patch: Partial<Prefs>) => {
      commit({
        ...storeRef.current,
        prefs: { ...storeRef.current.prefs, ...patch },
      });
    },
    [commit],
  );

  const finishGame = useCallback(() => {
    if (!storeRef.current.active) return;
    clearPendingLogs();
    commit({ ...storeRef.current, active: null });
    setView('home');
    notify('Game ended');
  }, [commit, clearPendingLogs, notify]);

  const restartCurrentGame = useCallback(() => {
    const active = storeRef.current.active;
    if (!active) return;
    clearPendingLogs();
    commit({
      ...storeRef.current,
      active: { game: restartGame(active.game), undo: [] },
    });
    haptic(10);
    notify('Game restarted');
  }, [commit, clearPendingLogs, haptic, notify]);

  const goHome = useCallback(() => {
    setView('home');
  }, []);

  // Keep screen awake during an active game when enabled.
  useEffect(() => {
    if (view !== 'game' || !store.prefs.keepAwake) return;
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;

    let disposed = false;
    let sentinel: WakeLockSentinel | null = null;

    const request = async () => {
      try {
        const lock = await navigator.wakeLock.request('screen');
        if (disposed) {
          void lock.release().catch(() => undefined);
          return;
        }
        sentinel = lock;
      } catch {
        // Wake lock can be denied in low-power mode or background tabs.
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') void request();
    };

    void request();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (sentinel) void sentinel.release().catch(() => undefined);
    };
  }, [view, store.prefs.keepAwake]);

  return (
    <>
      {view === 'game' && store.active ? (
        <GameScreen
          game={store.active.game}
          canUndo={store.active.undo.length > 0}
          undoCount={store.active.undo.length}
          prefs={store.prefs}
          feedback={toast?.text ?? null}
          onAction={perform}
          onLogEntry={logEvent}
          onUndo={undo}
          onHome={goHome}
          onRestart={restartCurrentGame}
          onFinish={finishGame}
          onPrefsChange={updatePrefs}
        />
      ) : (
        <HomeScreen
          setup={store.setup}
          activeGame={store.active?.game ?? null}
          onSetupChange={updateSetup}
          onStart={startGame}
          onResume={() => setView('game')}
        />
      )}
      {toast && view !== 'game' && (
        <div className="toast" role="status" aria-live="polite" key={toast.id}>
          {toast.text}
        </div>
      )}
    </>
  );
}
