import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { getColor } from '../formats';
import { JEWEL_COLOR_MAP, type ExtraField, type Game, type GameAction, type Target, type UnitView } from '../game';
import {
  BloodSplatter,
  CitySigil,
  Compass,
  Crown,
  JewelGem,
  ManaWatermark,
  Minus,
  Plus,
  PoisonEvaporate,
  PoisonHaze,
  Radiation,
  RotateFlip,
  Skull,
  Sliders,
  Sparkles,
  Swords,
  Zap,
} from './icons';

type UnitCardProps = {
  unit: UnitView;
  game: Game;
  step: 1 | 5;
  isTop: boolean;
  isDuelOpponent?: boolean;
  flipped: boolean;
  ambientSmoke?: boolean;
  onToggleFlip: () => void;
  onAction: (action: GameAction) => void;
  onOpenCounters: () => void;
};

function ExtraIcon({ field }: { field: ExtraField }) {
  if (field === 'energy') return <Zap size={12} />;
  if (field === 'experience') return <Sparkles size={12} />;
  return <Radiation size={12} />;
}

export function UnitCard({
  unit,
  game,
  step,
  isTop,
  isDuelOpponent = false,
  flipped,
  ambientSmoke = true,
  onToggleFlip,
  onAction,
  onOpenCounters,
}: UnitCardProps) {
  const color = getColor(unit.color);
  const secondary = unit.secondaryColor ? getColor(unit.secondaryColor) : null;

  const [pendingDelta, setPendingDelta] = useState(0);
  const [impact, setImpact] = useState<{
    kind: 'gain' | 'loss';
    intensity: 'normal' | 'heavy';
    key: number;
  } | null>(null);
  const [poisonFx, setPoisonFx] = useState<{
    kind: 'add' | 'remove';
    heavy: boolean;
    key: number;
  } | null>(null);
  const pendingDeltaRef = useRef(0);
  const pendingPoisonRef = useRef(0);
  const settleTimerRef = useRef<number | undefined>(undefined);
  const clearDeltaTimerRef = useRef<number | undefined>(undefined);
  const impactTimerRef = useRef<number | undefined>(undefined);
  const poisonSettleRef = useRef<number | undefined>(undefined);
  const poisonClearRef = useRef<number | undefined>(undefined);
  const holdTimeoutRef = useRef<number | undefined>(undefined);
  const holdIntervalRef = useRef<number | undefined>(undefined);
  const suppressClickRef = useRef(false);
  const prevLifeRef = useRef(unit.life);
  const prevPoisonRef = useRef(unit.poison);
  const prevGameIdRef = useRef(game.id);

  const clearHold = useCallback(() => {
    window.clearTimeout(holdTimeoutRef.current);
    window.clearInterval(holdIntervalRef.current);
    holdTimeoutRef.current = undefined;
    holdIntervalRef.current = undefined;
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(settleTimerRef.current);
      window.clearTimeout(clearDeltaTimerRef.current);
      window.clearTimeout(impactTimerRef.current);
      window.clearTimeout(poisonSettleRef.current);
      window.clearTimeout(poisonClearRef.current);
      clearHold();
    },
    [clearHold],
  );

  // Track net life delta over a brief pause (~650ms) so the player can finish
  // multi-tap adjustments before the healing glow or blood-red damage effect fires.
  useEffect(() => {
    if (prevGameIdRef.current !== game.id) {
      prevGameIdRef.current = game.id;
      prevLifeRef.current = unit.life;
      prevPoisonRef.current = unit.poison;
      pendingDeltaRef.current = 0;
      pendingPoisonRef.current = 0;
      setPendingDelta(0);
      setImpact(null);
      setPoisonFx(null);
      window.clearTimeout(settleTimerRef.current);
      window.clearTimeout(clearDeltaTimerRef.current);
      window.clearTimeout(impactTimerRef.current);
      window.clearTimeout(poisonSettleRef.current);
      window.clearTimeout(poisonClearRef.current);
      return;
    }

    const diff = unit.life - prevLifeRef.current;
    prevLifeRef.current = unit.life;
    if (diff === 0) return;

    pendingDeltaRef.current += diff;
    setPendingDelta(pendingDeltaRef.current);

    window.clearTimeout(settleTimerRef.current);
    window.clearTimeout(clearDeltaTimerRef.current);

    settleTimerRef.current = window.setTimeout(() => {
      const net = pendingDeltaRef.current;
      if (net !== 0) {
        const intensity = Math.abs(net) >= 5 ? 'heavy' : 'normal';
        setImpact({
          kind: net > 0 ? 'gain' : 'loss',
          intensity,
          key: Date.now(),
        });
        window.clearTimeout(impactTimerRef.current);
        impactTimerRef.current = window.setTimeout(() => setImpact(null), 1340);
      }

      clearDeltaTimerRef.current = window.setTimeout(() => {
        pendingDeltaRef.current = 0;
        setPendingDelta(0);
      }, net !== 0 ? 700 : 120);
    }, 650);
  }, [unit.life, game.id]);

  // Trigger corrosive venom haze on poison add or evaporating mist on poison removal after a 450ms settle pause.
  useEffect(() => {
    const diff = unit.poison - prevPoisonRef.current;
    prevPoisonRef.current = unit.poison;
    if (diff === 0) return;

    pendingPoisonRef.current += diff;
    window.clearTimeout(poisonSettleRef.current);

    poisonSettleRef.current = window.setTimeout(() => {
      const netPoison = pendingPoisonRef.current;
      pendingPoisonRef.current = 0;
      if (netPoison > 0) {
        const heavy = netPoison >= 3 || unit.poison >= game.poisonLimit;
        setPoisonFx({ kind: 'add', heavy, key: Date.now() });
        window.clearTimeout(poisonClearRef.current);
        poisonClearRef.current = window.setTimeout(() => setPoisonFx(null), 1460);
      } else if (netPoison < 0) {
        const heavy = Math.abs(netPoison) >= 3 || unit.poison === 0;
        setPoisonFx({ kind: 'remove', heavy, key: Date.now() });
        window.clearTimeout(poisonClearRef.current);
        poisonClearRef.current = window.setTimeout(() => setPoisonFx(null), 1340);
      }
    }, 450);
  }, [unit.poison, game.poisonLimit]);

  const target: Target = { kind: unit.kind, index: unit.index };

  const bumpLife = useCallback(
    (delta: number) => {
      onAction({ type: 'life', target: { kind: unit.kind, index: unit.index }, delta });
    },
    [onAction, unit.kind, unit.index],
  );

  const startHold = (direction: -1 | 1) => {
    clearHold();
    suppressClickRef.current = false;
    const burst = direction * 5;
    holdTimeoutRef.current = window.setTimeout(() => {
      suppressClickRef.current = true;
      bumpLife(burst);
      holdIntervalRef.current = window.setInterval(() => {
        bumpLife(burst);
      }, 320);
    }, 420);
  };

  const handleTap = (direction: -1 | 1) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    bumpLife(direction * step);
  };

  const style = {
    '--accent': color.accent,
    '--accent-soft': color.soft,
    '--accent-glow': color.glow,
    '--surface-top': color.surfaceTop,
    '--surface-bottom': color.surfaceBottom,
    '--smoke-delay': `${-(unit.index * 3.7)}s`,
  } as CSSProperties;

  const digits = Math.abs(unit.life).toString().length + (unit.life < 0 ? 1 : 0);
  const digitsClass = digits >= 4 ? ' d4' : digits === 3 ? ' d3' : '';
  const tag = game.archenemy ? (unit.isArchenemy ? 'Archenemy' : 'Hero') : unit.teamName ?? null;

  const poisonRatio = unit.poison / Math.max(game.poisonLimit, 1);
  const poisonTone =
    unit.poison >= game.poisonLimit
      ? ' is-danger'
      : poisonRatio >= 0.7
        ? ' is-warn'
        : '';

  const cmdrRatio =
    game.commanderDamageLimit > 0 ? unit.maxIncoming / game.commanderDamageLimit : 0;
  const commanderTone =
    game.commanderDamageLimit > 0 && unit.maxIncoming >= game.commanderDamageLimit
      ? ' is-danger'
      : cmdrRatio >= 0.75
        ? ' is-warn'
        : '';
  const activeCommander =
    game.commanderDamageLimit > 0 && unit.sources.length > 0
      ? unit.sources.reduce(
          (best, src) => ((unit.incoming[src.id] ?? 0) > (unit.incoming[best.id] ?? 0) ? src : best),
          unit.sources[0],
        )
      : null;
  const activeCommanderDamage = activeCommander ? (unit.incoming[activeCommander.id] ?? 0) : 0;
  const activeCommanderColor = activeCommander
    ? getColor(game.players[activeCommander.ownerIndex]?.color)
    : null;
  const activeCommanderLabel = activeCommander
    ? activeCommander.hasPartner
      ? `${activeCommander.ownerName} (${activeCommander.label.toLowerCase()})`
      : activeCommander.ownerName
    : '';

  const startingLife = game.teamMode
    ? (game.startingLifeBySeat[unit.index * 2] ?? 30)
    : (game.startingLifeBySeat[unit.index] ?? 20);
  const lowLife = !unit.out && unit.life > 0 && unit.life <= Math.max(4, Math.ceil(startingLife * 0.2));
  const visibleTokens = unit.customTokens.filter((token) => token.count > 0);
  const hasDesignations = unit.isMonarch || unit.hasInitiative || unit.hasCitysBlessing;
  const reasonText = unit.reasons.join(' · ');

  return (
    <section
      className={`unit-card${isTop ? ' is-top' : ''}${isDuelOpponent ? ' is-duel-opponent' : ''}${flipped ? ' is-flipped' : ''}${unit.out ? ' is-out' : ''}${lowLife ? ' is-low' : ''}${unit.isMonarch ? ' is-monarch' : ''}${impact ? ` is-fx-${impact.kind} is-fx-${impact.intensity}` : ''}${poisonFx ? (poisonFx.kind === 'add' ? ' is-fx-poison' : ' is-fx-poison-clear') : ''}`}
      style={style}
      aria-label={`${unit.displayName}: ${unit.life} life${unit.out ? `, would lose (${reasonText})` : ''}`}
    >
      <div className="unit-sheen" aria-hidden="true" />
      {ambientSmoke && (
        <div className="unit-smoke" aria-hidden="true">
          <span className="smoke-wisp smoke-wisp--a" />
          <span className="smoke-wisp smoke-wisp--b" />
          <span className="smoke-eddy" />
        </div>
      )}
      <div className="unit-filigree" aria-hidden="true">
        <span className="filigree-corner tl" />
        <span className="filigree-corner tr" />
        <span className="filigree-corner bl" />
        <span className="filigree-corner br" />
      </div>
      <div className="unit-watermark-wrap" aria-hidden="true">
        <ManaWatermark colorId={color.id} />
      </div>
      {impact && (
        <div
          key={impact.key}
          className={`unit-fx unit-fx--${impact.kind} unit-fx--${impact.intensity}`}
          aria-hidden="true"
        >
          {impact.kind === 'loss' && (
            <BloodSplatter heavy={impact.intensity === 'heavy'} variant={impact.key % 4} />
          )}
        </div>
      )}
      {poisonFx && (
        <div
          key={poisonFx.key}
          className={`unit-fx ${poisonFx.kind === 'add' ? 'unit-fx--poison' : 'unit-fx--poison-clear'}${poisonFx.heavy ? ' unit-fx--heavy' : ''}`}
          aria-hidden="true"
        >
          {poisonFx.kind === 'add' ? (
            <PoisonHaze heavy={poisonFx.heavy} />
          ) : (
            <PoisonEvaporate heavy={poisonFx.heavy} />
          )}
        </div>
      )}

      <header className="unit-head">
        <span className="unit-dots" aria-hidden="true">
          <span className="unit-dot" />
          {secondary && (
            <span
              className="unit-dot unit-dot--secondary"
              style={{ background: secondary.accent, boxShadow: `0 0 10px ${secondary.glow}` }}
            />
          )}
        </span>
        {tag && <span className={`unit-tag${unit.isArchenemy ? ' is-boss' : ''}`}>{tag}</span>}
        <h2 className="unit-name" title={tag ? `${tag} · ${unit.displayName}` : unit.displayName}>
          {unit.displayName}
        </h2>
        {hasDesignations && (
          <div className="unit-designations" aria-label={`Tabletop designations for ${unit.displayName}`}>
            {unit.isMonarch && (
              <button
                type="button"
                className="desig-pill desig-pill--monarch"
                onClick={onOpenCounters}
                aria-label={`${unit.displayName} is the Monarch. Open counters`}
                title="The Monarch · tap to manage"
              >
                <Crown size={12} />
                <span className="desig-label">Monarch</span>
              </button>
            )}
            {unit.hasInitiative && (
              <button
                type="button"
                className="desig-pill desig-pill--initiative"
                onClick={onOpenCounters}
                aria-label={`${unit.displayName} has the Initiative. Open counters`}
                title="The Initiative · tap to manage"
              >
                <Compass size={12} />
                <span className="desig-label">Initiative</span>
              </button>
            )}
            {unit.hasCitysBlessing && (
              <button
                type="button"
                className="desig-pill desig-pill--blessing"
                onClick={onOpenCounters}
                aria-label={`${unit.displayName} has the City's Blessing. Open counters`}
                title="City's Blessing · tap to manage"
              >
                <CitySigil size={12} />
                <span className="desig-label">Blessing</span>
              </button>
            )}
          </div>
        )}
        {unit.activeExtras.length > 0 && (
          <button
            type="button"
            className="unit-extras-pill"
            onClick={onOpenCounters}
            aria-label={`Extra counters for ${unit.displayName}`}
            title="Active extra counters · open sheet"
          >
            {unit.activeExtras.map((extra) => (
              <span key={extra.field} className={`mini-extra mini-extra--${extra.field}`}>
                <ExtraIcon field={extra.field} />
                {extra.value}
              </span>
            ))}
          </button>
        )}
        <button
          type="button"
          className="unit-flip-btn"
          onClick={onToggleFlip}
          aria-pressed={flipped}
          aria-label={`Flip ${unit.displayName} card ${flipped ? 'right-side up' : 'upside down'}`}
          title={flipped ? 'Flip right-side up' : 'Flip upside down for across the table'}
        >
          <RotateFlip size={13} />
        </button>
      </header>

      <div className="life-stage">
        <button
          type="button"
          className="life-zone life-zone--minus"
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            startHold(-1);
          }}
          onPointerUp={clearHold}
          onPointerLeave={clearHold}
          onPointerCancel={clearHold}
          onClick={() => handleTap(-1)}
          aria-label={`${unit.displayName}: minus ${step} life (hold for −5)`}
          title={`−${step} life (hold for −5)`}
        >
          <span className="zone-glyph">
            <Minus size={28} strokeWidth={2.3} />
            <span className="zone-step">{step}</span>
          </span>
        </button>

        <div className="life-center">
          <div className="life-readout">
            <span
              className={`delta-badge${pendingDelta !== 0 ? ' is-visible' : ''}${pendingDelta > 0 ? ' is-gain' : pendingDelta < 0 ? ' is-loss' : ''}`}
              aria-hidden="true"
            >
              {pendingDelta > 0 ? `+${pendingDelta}` : pendingDelta < 0 ? `−${Math.abs(pendingDelta)}` : ''}
            </span>

            <button
              type="button"
              className={`life-total${digitsClass}`}
              onClick={onOpenCounters}
              aria-label={`${unit.displayName}: ${unit.life} life. Open counters`}
              title="Tap to open poison, commander damage & counters"
            >
              <span
                key={impact ? impact.key : 'idle'}
                className={`life-num${impact ? ` is-${impact.kind}` : ''}`}
              >
                {unit.life}
              </span>
            </button>
          </div>

          <span
            className={`life-caption${unit.out ? ' is-warning' : ''}`}
            title={unit.out ? reasonText : 'Life total'}
          >
            {unit.out ? reasonText : 'life'}
          </span>
        </div>

        <button
          type="button"
          className="life-zone life-zone--plus"
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            startHold(1);
          }}
          onPointerUp={clearHold}
          onPointerLeave={clearHold}
          onPointerCancel={clearHold}
          onClick={() => handleTap(1)}
          aria-label={`${unit.displayName}: plus ${step} life (hold for +5)`}
          title={`+${step} life (hold for +5)`}
        >
          <span className="zone-glyph">
            <Plus size={28} strokeWidth={2.3} />
            <span className="zone-step">{step}</span>
          </span>
        </button>
      </div>

      {visibleTokens.length > 0 && (
        <div className="jewel-tray" aria-label={`${unit.displayName} custom tokens`}>
          {visibleTokens.map((token) => {
            const gem = JEWEL_COLOR_MAP[token.color] ?? JEWEL_COLOR_MAP.topaz;
            return (
              <div
                key={token.id}
                className="jewel-stepper"
                style={
                  {
                    '--gem-fill': gem.fill,
                    '--gem-glow': gem.glow,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  className="jewel-step-btn"
                  onClick={() =>
                    onAction({
                      type: 'customToken',
                      playerIndex: token.playerIndex,
                      tokenId: token.id,
                      delta: -1,
                    })
                  }
                  aria-label={`${token.ownerName}: remove one ${token.name}`}
                  title={`Remove 1 ${token.name}`}
                >
                  <Minus size={11} strokeWidth={2.5} />
                </button>
                <button
                  type="button"
                  className="jewel-chip"
                  onClick={onOpenCounters}
                  aria-label={`${token.name}: ${token.count}. Open counters`}
                  title={`${token.name}: ${token.count} · tap to edit`}
                >
                  <JewelGem color={token.color} size={14} />
                  <span className="jewel-name">{token.name}</span>
                  <span className="jewel-count">{token.count}</span>
                </button>
                <button
                  type="button"
                  className="jewel-step-btn"
                  onClick={() =>
                    onAction({
                      type: 'customToken',
                      playerIndex: token.playerIndex,
                      tokenId: token.id,
                      delta: 1,
                    })
                  }
                  aria-label={`${token.ownerName}: add one ${token.name}`}
                  title={`Add 1 ${token.name}`}
                >
                  <Plus size={11} strokeWidth={2.5} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <footer className="unit-foot">
        <div className={`poison-stepper${poisonTone}`} title={`Poison (${unit.poison}/${game.poisonLimit})`}>
          <button
            type="button"
            className="step-btn"
            onClick={() => onAction({ type: 'poison', target, delta: -1 })}
            disabled={unit.poison <= 0}
            aria-label={`${unit.displayName}: remove one poison counter`}
            title="Remove 1 poison"
          >
            <Minus size={14} strokeWidth={2.3} />
          </button>
          <button
            type="button"
            className="poison-main"
            onClick={onOpenCounters}
            aria-label={`${unit.displayName}: ${unit.poison} of ${game.poisonLimit} poison counters. Open counters`}
            title="Open poison & counters"
          >
            <Skull size={14} />
            <span className="counter-value">{unit.poison}</span>
            <span className="counter-label">Poison</span>
          </button>
          <button
            type="button"
            className="step-btn"
            onClick={() => onAction({ type: 'poison', target, delta: 1 })}
            aria-label={`${unit.displayName}: add one poison counter`}
            title="Add 1 poison"
          >
            <Plus size={14} strokeWidth={2.3} />
          </button>
        </div>

        {activeCommander ? (
          <div
            className={`commander-stepper${commanderTone}`}
            title={`Commander damage from ${activeCommanderLabel} (${activeCommanderDamage}/${game.commanderDamageLimit})`}
          >
            <button
              type="button"
              className="step-btn"
              onClick={() =>
                onAction({
                  type: 'commander',
                  target,
                  commanderId: activeCommander.id,
                  delta: -1,
                })
              }
              disabled={activeCommanderDamage <= 0}
              aria-label={`${unit.displayName}: remove one commander damage from ${activeCommanderLabel}`}
              title={`Remove 1 commander damage (${activeCommanderLabel})`}
            >
              <Minus size={14} strokeWidth={2.3} />
            </button>
            <button
              type="button"
              className="commander-main"
              onClick={onOpenCounters}
              aria-label={`${unit.displayName}: ${activeCommanderDamage} of ${game.commanderDamageLimit} commander damage from ${activeCommanderLabel}. Open commander damage tracker`}
              title={
                unit.sources.length > 1
                  ? `${activeCommanderLabel}: ${activeCommanderDamage} · tap to view all commanders`
                  : 'Open commander damage & counters'
              }
            >
              <Swords size={14} />
              {unit.sources.length > 1 && activeCommanderColor && (
                <span
                  className="cmdr-src-dot"
                  style={{ background: activeCommanderColor.accent }}
                  aria-hidden="true"
                />
              )}
              <span className="counter-value">{activeCommanderDamage}</span>
              <span className="counter-label">Cmdr</span>
            </button>
            <button
              type="button"
              className="step-btn"
              onClick={() =>
                onAction({
                  type: 'commander',
                  target,
                  commanderId: activeCommander.id,
                  delta: 1,
                })
              }
              aria-label={`${unit.displayName}: add one commander damage from ${activeCommanderLabel}`}
              title={`Add 1 commander damage (${activeCommanderLabel})`}
            >
              <Plus size={14} strokeWidth={2.3} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="commander-chip"
            onClick={onOpenCounters}
            aria-label={`${unit.displayName}: open all counters`}
            title="Open all counters"
          >
            <Sliders size={14} />
            <span className="counter-label">Counters</span>
          </button>
        )}
      </footer>
    </section>
  );
}
