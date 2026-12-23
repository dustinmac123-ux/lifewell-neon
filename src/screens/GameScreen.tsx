import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getColor, rulesSubtitle } from '../formats';
import {
  getAutomaticOutcome,
  getUnitViews,
  type Game,
  type GameAction,
  type GameLogEntry,
  type LogKind,
  type Target,
} from '../game';
import type { Prefs } from '../storage';
import { formatDuration, type TimerMode } from '../tabletop';
import { CounterSheet } from '../components/CounterSheet';
import { EndGameSheet } from '../components/EndGameSheet';
import { MenuSheet } from '../components/MenuSheet';
import { Sheet } from '../components/Sheet';
import {
  TabletopToolsSheet,
  type MatchTimerState,
  type ToolsTab,
} from '../components/TabletopToolsSheet';
import { UnitCard } from '../components/UnitCard';
import {
  ChevronDown,
  ChevronLeft,
  Clock,
  Crown,
  D20,
  Minus,
  Moon,
  Plus,
  Skull,
  Sliders,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Undo,
  X,
  Zap,
} from '../components/icons';

type GameScreenProps = {
  game: Game;
  canUndo: boolean;
  undoCount: number;
  prefs: Prefs;
  feedback: string | null;
  onAction: (action: GameAction) => void;
  onLogEntry: (entry: Omit<GameLogEntry, 'id' | 'at'>) => void;
  onUndo: () => void;
  onHome: () => void;
  onRestart: () => void;
  onFinish: () => void;
  onPrefsChange: (patch: Partial<Prefs>) => void;
};

type SheetKind = 'menu' | 'counters' | 'tools' | 'restart' | 'end' | null;

function formatLogTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function LogBadgeIcon({ kind }: { kind: LogKind }) {
  if (kind === 'life-gain') return <Plus size={12} strokeWidth={2.6} />;
  if (kind === 'life-loss') return <Minus size={12} strokeWidth={2.6} />;
  if (kind === 'poison') return <Skull size={12} />;
  if (kind === 'commander' || kind === 'partner') return <Swords size={12} />;
  if (kind === 'token') return <Sparkles size={12} />;
  if (kind === 'designation') return <Crown size={12} />;
  if (kind === 'roll') return <D20 size={12} />;
  return <Zap size={12} />;
}

export function GameScreen({
  game,
  canUndo,
  undoCount,
  prefs,
  feedback,
  onAction,
  onLogEntry,
  onUndo,
  onHome,
  onRestart,
  onFinish,
  onPrefsChange,
}: GameScreenProps) {
  const [step, setStep] = useState<1 | 5>(1);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [toolsTab, setToolsTab] = useState<ToolsTab>('roll');
  const [logOpen, setLogOpen] = useState(false);
  const [counterTarget, setCounterTarget] = useState<Target | null>(null);
  const [flipOverrides, setFlipOverrides] = useState<Record<string, boolean>>({});
  const [timer, setTimer] = useState<MatchTimerState>({
    visible: false,
    mode: 'countdown',
    presetSeconds: 3000,
    running: false,
    seconds: 3000,
  });
  const timerAnchorRef = useRef<{ startedAtMs: number; baseSeconds: number } | null>(null);

  // Reset per-card manual flip overrides whenever the game or tabletop preference changes.
  useEffect(() => {
    setFlipOverrides({});
    setLogOpen(false);
  }, [game.id, prefs.tabletopFlip]);

  const units = useMemo(() => getUnitViews(game), [game]);
  const outcome = useMemo(() => getAutomaticOutcome(game), [game]);
  const logEntries = game.log ?? [];

  const counterUnit = counterTarget
    ? units.find(
        (unit) => unit.kind === counterTarget.kind && unit.index === counterTarget.index,
      ) ?? null
    : null;

  // Zero-idle-drain timer loop: runs setInterval ONLY while actively ticking.
  useEffect(() => {
    if (!timer.running) return;
    const tick = () => {
      const anchor = timerAnchorRef.current;
      if (!anchor) return;
      const elapsed = Math.floor((Date.now() - anchor.startedAtMs) / 1000);
      if (timer.mode === 'stopwatch') {
        const nextSeconds = anchor.baseSeconds + elapsed;
        setTimer((prev) =>
          prev.running && prev.seconds !== nextSeconds ? { ...prev, seconds: nextSeconds } : prev,
        );
      } else {
        const remaining = Math.max(0, anchor.baseSeconds - elapsed);
        if (remaining === 0) {
          timerAnchorRef.current = null;
          setTimer((prev) => (prev.running ? { ...prev, seconds: 0, running: false } : prev));
        } else {
          setTimer((prev) =>
            prev.running && prev.seconds !== remaining ? { ...prev, seconds: remaining } : prev,
          );
        }
      }
    };
    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [timer.running, timer.mode]);

  const handleTimerMode = useCallback((mode: TimerMode) => {
    timerAnchorRef.current = null;
    setTimer((prev) => ({
      ...prev,
      mode,
      running: false,
      seconds: mode === 'stopwatch' ? 0 : prev.presetSeconds,
    }));
  }, []);

  const handleTimerPreset = useCallback((presetSeconds: number) => {
    timerAnchorRef.current = null;
    setTimer((prev) => ({
      ...prev,
      mode: 'countdown',
      presetSeconds,
      running: false,
      seconds: presetSeconds,
      visible: true,
    }));
  }, []);

  const handleTimerToggleRun = useCallback(() => {
    setTimer((prev) => {
      if (prev.running) {
        const anchor = timerAnchorRef.current;
        timerAnchorRef.current = null;
        if (!anchor) return { ...prev, running: false };
        const elapsed = Math.floor((Date.now() - anchor.startedAtMs) / 1000);
        const settled =
          prev.mode === 'stopwatch'
            ? anchor.baseSeconds + elapsed
            : Math.max(0, anchor.baseSeconds - elapsed);
        return { ...prev, running: false, seconds: settled };
      }
      const base =
        prev.mode === 'countdown' && prev.seconds <= 0 ? prev.presetSeconds : prev.seconds;
      timerAnchorRef.current = { startedAtMs: Date.now(), baseSeconds: base };
      return { ...prev, running: true, visible: true, seconds: base };
    });
  }, []);

  const handleTimerReset = useCallback(() => {
    timerAnchorRef.current = null;
    setTimer((prev) => ({
      ...prev,
      running: false,
      seconds: prev.mode === 'stopwatch' ? 0 : prev.presetSeconds,
    }));
  }, []);

  const handleTimerToggleVisible = useCallback((visible: boolean) => {
    setTimer((prev) => ({ ...prev, visible }));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && logOpen) {
        event.preventDefault();
        setLogOpen(false);
        return;
      }
      if (sheet !== null) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        if (canUndo) {
          event.preventDefault();
          onUndo();
        }
      } else if (!event.metaKey && !event.ctrlKey && !event.altKey) {
        if (event.key === '1') setStep(1);
        else if (event.key === '5') setStep(5);
        else if (event.key.toLowerCase() === 't') {
          event.preventDefault();
          setLogOpen(false);
          setToolsTab('roll');
          setSheet('tools');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheet, logOpen, canUndo, onUndo]);

  const duel = game.teamMode || units.length === 2;
  const boardClass = duel
    ? `board board--duel${prefs.tabletopFlip ? ' is-tabletop' : ''}`
    : 'board board--pod';
  const closeSheet = () => setSheet(null);
  const openCounters = (target: Target) => {
    setCounterTarget(target);
    setSheet('counters');
  };
  const openTools = (tab: ToolsTab = 'roll') => {
    setLogOpen(false);
    setToolsTab(tab);
    setSheet('tools');
  };

  const timerExpired = timer.mode === 'countdown' && timer.seconds === 0 && !timer.running;
  const hasTopPills = game.dayNight !== null || timer.visible;

  const defaultFlipped = (index: number): boolean => {
    if (!prefs.tabletopFlip) return false;
    if (duel) return index === 1; // Player 2 / Team 2 faces across the table
    if (units.length === 6) return index < 3; // Top half of 6-player pod
    return index < 2; // Top row of 3, 4, or 5-player pod
  };

  const isUnitFlipped = (key: string, index: number): boolean =>
    key in flipOverrides ? flipOverrides[key] : defaultFlipped(index);

  const toggleUnitFlip = (key: string, index: number) => {
    setFlipOverrides((prev) => ({
      ...prev,
      [key]: !(key in prev ? prev[key] : defaultFlipped(index)),
    }));
  };

  return (
    <div className={`game-screen${game.teamMode ? ' is-teams' : ''}`}>
      <header className="game-bar">
        <button
          type="button"
          className="icon-btn"
          onClick={onHome}
          aria-label="Back to setup. Your game stays saved."
          title="Back to setup (game stays saved)"
        >
          <ChevronLeft size={21} />
        </button>

        <button
          type="button"
          className={`game-title game-title-trigger${feedback ? ' has-feedback' : ''}${logOpen ? ' is-open' : ''}`}
          onClick={() => setLogOpen((open) => !open)}
          aria-expanded={logOpen}
          aria-controls="game-log-dropdown"
          aria-label={`Toggle game log (${logEntries.length} ${logEntries.length === 1 ? 'event' : 'events'})`}
          title="View game log"
        >
          <span className="game-title-top" aria-live="polite">
            <strong title={feedback ?? game.formatName}>{feedback ?? game.formatName}</strong>
            <ChevronDown size={14} className="log-chevron" aria-hidden="true" />
          </span>
          <span className="game-title-sub">
            {logEntries.length > 0
              ? `Log (${logEntries.length}) · ${rulesSubtitle(game)}`
              : rulesSubtitle(game)}
          </span>
        </button>

        {hasTopPills && (
          <div className="game-bar-pills">
            {game.dayNight && (
              <button
                type="button"
                className={`bar-pill bar-pill--${game.dayNight}`}
                onClick={() =>
                  onAction({
                    type: 'setDayNight',
                    value: game.dayNight === 'day' ? 'night' : 'day',
                  })
                }
                aria-label={`Currently ${game.dayNight}. Switch to ${game.dayNight === 'day' ? 'night' : 'day'}`}
                title={`Currently ${game.dayNight === 'day' ? 'Day' : 'Night'} · tap to switch`}
              >
                {game.dayNight === 'day' ? <Sun size={13} /> : <Moon size={13} />}
                <span>{game.dayNight === 'day' ? 'Day' : 'Night'}</span>
              </button>
            )}

            {timer.visible && (
              <button
                type="button"
                className={`bar-pill bar-pill--timer${timer.running ? ' is-running' : ''}${timerExpired ? ' is-expired' : ''}`}
                onClick={() => openTools('timer')}
                aria-label={`Timer ${formatDuration(timer.seconds)}${timerExpired ? ', time is up' : timer.running ? ', running' : ', paused'}. Open timer`}
                title="Open match timer"
              >
                {timerExpired ? (
                  <span className="timer-expired-dot" aria-hidden="true" />
                ) : (
                  <Clock size={13} />
                )}
                <span>{formatDuration(timer.seconds)}</span>
              </button>
            )}
          </div>
        )}

        <div
          className="step-toggle"
          role="group"
          aria-label="Life change step"
          title="Life button step (or hold button for ±5)"
        >
          <button
            type="button"
            aria-pressed={step === 1}
            aria-label="Change life by 1"
            onClick={() => setStep(1)}
          >
            ±1
          </button>
          <button
            type="button"
            aria-pressed={step === 5}
            aria-label="Change life by 5"
            onClick={() => setStep(5)}
          >
            ±5
          </button>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={() => openTools('roll')}
          aria-label="Tabletop tools"
          title="Tabletop tools (T)"
        >
          <D20 size={19} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo last change"
          title={canUndo ? `Undo (${undoCount} saved)` : 'Nothing to undo'}
        >
          <Undo size={19} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setLogOpen(false);
            setSheet('menu');
          }}
          aria-label="Game menu"
          title="Game options"
        >
          <Sliders size={19} />
        </button>
      </header>

      {logOpen && (
        <>
          <div
            className="log-backdrop"
            aria-hidden="true"
            onClick={() => setLogOpen(false)}
          />
          <section
            id="game-log-dropdown"
            className="log-dropdown"
            aria-label="Game log"
          >
            <header className="log-head">
              <div>
                <strong>Game log</strong>
                <span>
                  {logEntries.length === 0
                    ? 'No moves yet'
                    : `${logEntries.length} ${logEntries.length === 1 ? 'event' : 'events'}`}
                </span>
              </div>
              <button
                type="button"
                className="log-close"
                onClick={() => setLogOpen(false)}
                aria-label="Close game log"
              >
                <X size={15} />
              </button>
            </header>

            {logEntries.length === 0 ? (
              <p className="log-empty">
                Life changes, poison counters, commander damage, and custom tokens will be logged
                here as you play.
              </p>
            ) : (
              <ol className="log-list">
                {logEntries.map((entry) => {
                  const color = getColor(entry.color);
                  return (
                    <li key={entry.id} className={`log-item log-item--${entry.kind}`}>
                      <span className={`log-kind log-kind--${entry.kind}`} aria-hidden="true">
                        <LogBadgeIcon kind={entry.kind} />
                      </span>
                      <div className="log-main">
                        <span className="log-actor">
                          <span
                            className="log-dot"
                            style={{ background: color.accent }}
                            aria-hidden="true"
                          />
                          {entry.actor}
                        </span>
                        <span className="log-text">{entry.text}</span>
                      </div>
                      <div className="log-meta">
                        {entry.total !== undefined && (
                          <span className="log-total">→ {entry.total}</span>
                        )}
                        <time className="log-time">{formatLogTime(entry.at)}</time>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </>
      )}

      {outcome && (
        <div className={`outcome-bar${outcome.kind === 'draw' ? ' is-draw' : ''}`} role="status">
          <span className="outcome-label">
            <Trophy size={15} />
            <strong>{outcome.label}</strong>
          </span>
          <button type="button" className="outcome-btn" onClick={() => setSheet('end')}>
            End game
          </button>
        </div>
      )}

      <main className={boardClass} data-count={units.length} aria-label="Life totals">
        {units.map((unit, index) => (
          <UnitCard
            key={unit.key}
            unit={unit}
            game={game}
            step={step}
            isTop={duel && index === 0}
            isDuelOpponent={duel && index === 1}
            flipped={isUnitFlipped(unit.key, index)}
            ambientSmoke={prefs.ambientSmoke}
            onToggleFlip={() => toggleUnitFlip(unit.key, index)}
            onAction={onAction}
            onOpenCounters={() => openCounters({ kind: unit.kind, index: unit.index })}
          />
        ))}
      </main>

      <CounterSheet
        open={sheet === 'counters'}
        onClose={closeSheet}
        game={game}
        unit={counterUnit}
        onAction={onAction}
      />

      <TabletopToolsSheet
        open={sheet === 'tools'}
        initialTab={toolsTab}
        onClose={closeSheet}
        game={game}
        units={units}
        onAction={onAction}
        onLogEntry={onLogEntry}
        timer={timer}
        onTimerMode={handleTimerMode}
        onTimerPreset={handleTimerPreset}
        onTimerToggleRun={handleTimerToggleRun}
        onTimerReset={handleTimerReset}
        onTimerToggleVisible={handleTimerToggleVisible}
      />

      <MenuSheet
        open={sheet === 'menu'}
        onClose={closeSheet}
        game={game}
        onRestartGame={() => setSheet('restart')}
        onEndGame={() => setSheet('end')}
        prefs={prefs}
        onPrefsChange={onPrefsChange}
      />

      <Sheet
        open={sheet === 'restart'}
        onClose={closeSheet}
        kicker="Restart game"
        title="Restart this game?"
      >
        <p className="sheet-lede">
          Reset all life totals, poison, commander damage, and counters back to starting values
          with the same players and rules.
        </p>
        <div className="sheet-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              closeSheet();
              onRestart();
            }}
          >
            Restart game
          </button>
          <button type="button" className="btn btn--ghost" onClick={closeSheet}>
            Keep playing
          </button>
        </div>
      </Sheet>

      <EndGameSheet
        open={sheet === 'end'}
        onClose={closeSheet}
        game={game}
        onFinish={onFinish}
      />
    </div>
  );
}
