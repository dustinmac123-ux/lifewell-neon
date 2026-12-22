import { useEffect, useMemo, useState } from 'react';
import { rulesSubtitle } from '../formats';
import {
  getAutomaticOutcome,
  getUnitViews,
  type Game,
  type GameAction,
  type Target,
} from '../game';
import type { Prefs } from '../storage';
import { CounterSheet } from '../components/CounterSheet';
import { EndGameSheet } from '../components/EndGameSheet';
import { MenuSheet } from '../components/MenuSheet';
import { UnitCard } from '../components/UnitCard';
import { ChevronLeft, Sliders, Trophy, Undo } from '../components/icons';

type GameScreenProps = {
  game: Game;
  canUndo: boolean;
  undoCount: number;
  prefs: Prefs;
  feedback: string | null;
  onAction: (action: GameAction) => void;
  onUndo: () => void;
  onHome: () => void;
  onFinish: () => void;
  onPrefsChange: (patch: Partial<Prefs>) => void;
};

type SheetKind = 'menu' | 'counters' | 'end' | null;

export function GameScreen({
  game,
  canUndo,
  undoCount,
  prefs,
  feedback,
  onAction,
  onUndo,
  onHome,
  onFinish,
  onPrefsChange,
}: GameScreenProps) {
  const [step, setStep] = useState<1 | 5>(1);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [counterTarget, setCounterTarget] = useState<Target | null>(null);
  const [flipOverrides, setFlipOverrides] = useState<Record<string, boolean>>({});

  // Reset per-card manual flip overrides whenever the game or tabletop preference changes.
  useEffect(() => {
    setFlipOverrides({});
  }, [game.id, prefs.tabletopFlip]);

  const units = useMemo(() => getUnitViews(game), [game]);
  const outcome = useMemo(() => getAutomaticOutcome(game), [game]);

  const counterUnit = counterTarget
    ? units.find(
        (unit) => unit.kind === counterTarget.kind && unit.index === counterTarget.index,
      ) ?? null
    : null;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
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
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheet, canUndo, onUndo]);

  const duel = game.teamMode || units.length === 2;
  const boardClass = duel
    ? `board board--duel${prefs.tabletopFlip ? ' is-tabletop' : ''}`
    : 'board board--pod';
  const closeSheet = () => setSheet(null);
  const openCounters = (target: Target) => {
    setCounterTarget(target);
    setSheet('counters');
  };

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

        <div className={`game-title${feedback ? ' has-feedback' : ''}`} aria-live="polite">
          <strong title={feedback ?? game.formatName}>{feedback ?? game.formatName}</strong>
          <span>{rulesSubtitle(game)}</span>
        </div>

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
          onClick={() => setSheet('menu')}
          aria-label="Game menu"
          title="Game options"
        >
          <Sliders size={19} />
        </button>
      </header>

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

      <MenuSheet
        open={sheet === 'menu'}
        onClose={closeSheet}
        game={game}
        onEndGame={() => setSheet('end')}
        prefs={prefs}
        onPrefsChange={onPrefsChange}
      />

      <EndGameSheet
        open={sheet === 'end'}
        onClose={closeSheet}
        game={game}
        onFinish={onFinish}
      />
    </div>
  );
}
