import { useCallback, useEffect, useRef, useState } from 'react';
import { applyAction, createGame, type GameAction } from './game';
import type { Setup } from './formats';
import { loadStore, saveStore, UNDO_LIMIT, type Prefs, type StoredState } from './storage';
import { HomeScreen } from './screens/HomeScreen';
import { GameScreen } from './screens/GameScreen';

type View = 'home' | 'game';

export default function App() {
  const [store, setStore] = useState<StoredState>(() => loadStore());
  // Handlers read from storeRef so rapid taps accumulate accurately before React re-renders.
  const storeRef = useRef(store);
  const [view, setView] = useState<View>(() => (store.active ? 'game' : 'home'));
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const commit = useCallback((next: StoredState) => {
    storeRef.current = next;
    setStore(next);
  }, []);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
    },
    [],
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

  const perform = useCallback(
    (action: GameAction) => {
      const current = storeRef.current;
      const active = current.active;
      if (!active) return;
      const result = applyAction(active.game, action);
      if (!result.changed) return;
      const undo = [...active.undo, { label: result.label, game: active.game }].slice(-UNDO_LIMIT);
      commit({ ...current, active: { game: result.game, undo } });
      haptic();
      notify(result.label);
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
      commit({
        ...storeRef.current,
        setup,
        active: { game: createGame(setup), undo: [] },
      });
      setView('game');
      setToast(null);
    },
    [commit],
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
    commit({ ...storeRef.current, active: null });
    setView('home');
    notify('Game ended');
  }, [commit, notify]);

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
          onUndo={undo}
          onHome={goHome}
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
