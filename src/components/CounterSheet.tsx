import type { CSSProperties } from 'react';
import { FORMAT_MAP, getColor } from '../formats';
import type { ExtraField, Game, GameAction, Target, UnitView } from '../game';
import { Minus, Plus, Radiation, Skull, Sparkles, Zap } from './icons';
import { Sheet } from './Sheet';

type CounterSheetProps = {
  open: boolean;
  onClose: () => void;
  game: Game;
  unit: UnitView | null;
  onAction: (action: GameAction) => void;
};

type MiniStepperProps = {
  value: number;
  onChange: (delta: number) => void;
  addLabel: string;
  removeLabel: string;
  danger?: boolean;
};

function MiniStepper({ value, onChange, addLabel, removeLabel, danger }: MiniStepperProps) {
  return (
    <div className="mini-stepper">
      <button
        type="button"
        onClick={() => onChange(-1)}
        disabled={value <= 0}
        aria-label={removeLabel}
      >
        <Minus size={15} strokeWidth={2.3} />
      </button>
      <output className={danger ? 'is-danger' : ''}>{value}</output>
      <button type="button" onClick={() => onChange(1)} aria-label={addLabel}>
        <Plus size={15} strokeWidth={2.3} />
      </button>
    </div>
  );
}

const EXTRA_ROWS: { field: ExtraField; label: string }[] = [
  { field: 'energy', label: 'Energy' },
  { field: 'experience', label: 'Experience' },
  { field: 'rad', label: 'Rad' },
];

function ExtraGlyph({ field }: { field: ExtraField }) {
  if (field === 'energy') return <Zap size={14} />;
  if (field === 'experience') return <Sparkles size={14} />;
  return <Radiation size={14} />;
}

function ExtraRows({
  game,
  playerIndex,
  playerName,
  onAction,
}: {
  game: Game;
  playerIndex: number;
  playerName: string;
  onAction: (action: GameAction) => void;
}) {
  const player = game.players[playerIndex];
  if (!player) return null;
  return (
    <div className="extra-list">
      {EXTRA_ROWS.map(({ field, label }) => (
        <div className="extra-row" key={field}>
          <span className={`extra-badge extra-badge--${field}`} aria-hidden="true">
            <ExtraGlyph field={field} />
          </span>
          <span className="extra-name">{label}</span>
          <MiniStepper
            value={player[field]}
            onChange={(delta) => onAction({ type: 'extra', playerIndex, field, delta })}
            addLabel={`${playerName}: add one ${label.toLowerCase()} counter`}
            removeLabel={`${playerName}: remove one ${label.toLowerCase()} counter`}
          />
        </div>
      ))}
    </div>
  );
}

export function CounterSheet({ open, onClose, game, unit, onAction }: CounterSheetProps) {
  if (!unit) {
    return (
      <Sheet open={false} onClose={onClose} title="Counters">
        <div />
      </Sheet>
    );
  }

  const color = getColor(unit.color);
  const titleStyle = {
    '--accent': color.accent,
    '--accent-glow': color.glow,
  } as CSSProperties;
  const target: Target = { kind: unit.kind, index: unit.index };
  const who = unit.kind === 'team' ? 'this team' : 'this player';
  const poisonLimit = game.poisonLimit;
  const poisonDanger = unit.poison >= poisonLimit;
  const remaining = poisonLimit - unit.poison;
  const pipCount = Math.min(Math.max(poisonLimit, 1), 20);
  const filledPips = Math.min(unit.poison, pipCount);
  const pipStyle = { '--pips': pipCount } as CSSProperties;
  const commanderLimit = game.commanderDamageLimit;
  const hasCommanders = commanderLimit > 0 && unit.sources.length > 0;
  const canAddPartners =
    commanderLimit > 0 && Boolean(FORMAT_MAP[game.formatId]?.allowsPartners);

  const kicker =
    unit.kind === 'team'
      ? `${unit.teamName} · shared counters`
      : unit.isArchenemy
        ? 'Archenemy · counters'
        : 'Player counters';

  return (
    <Sheet
      open={open}
      onClose={onClose}
      kicker={kicker}
      title={
        <span className="sheet-title-inner" style={titleStyle}>
          <span className="unit-dot" aria-hidden="true" />
          <span className="sheet-title-text">{unit.displayName}</span>
        </span>
      }
    >
      <section className="counter-section" aria-label="Poison counters">
        <div className="counter-head">
          <h3>Poison</h3>
          <span className="hint">
            Loses at {poisonLimit}
            {unit.kind === 'team' ? ' (team)' : ''}
          </span>
        </div>
        <div className={`big-stepper${poisonDanger ? ' is-danger' : ''}`}>
          <button
            type="button"
            onClick={() => onAction({ type: 'poison', target, delta: -1 })}
            disabled={unit.poison <= 0}
            aria-label={`${unit.displayName}: remove one poison counter`}
          >
            <Minus size={22} strokeWidth={2.3} />
          </button>
          <output className="big-value" aria-live="polite" aria-label={`${unit.poison} poison counters`}>
            {unit.poison}
          </output>
          <button
            type="button"
            onClick={() => onAction({ type: 'poison', target, delta: 1 })}
            aria-label={`${unit.displayName}: add one poison counter`}
          >
            <Plus size={22} strokeWidth={2.3} />
          </button>
        </div>
        <div
          className={`pips${poisonDanger ? ' is-danger' : ''}`}
          style={pipStyle}
          aria-hidden="true"
        >
          {Array.from({ length: pipCount }, (_, index) => (
            <span key={index} className={`pip${index < filledPips ? ' is-on' : ''}`}>
              <Skull size={11} strokeWidth={2} />
            </span>
          ))}
        </div>
        <p className="counter-note">
          {poisonDanger ? (
            <>
              <strong>
                At {poisonLimit} or more poison, {who} would lose the game.
              </strong>{' '}
              Keep tracking if an effect prevents the loss.
            </>
          ) : (
            <>
              <strong>
                {remaining} more poison {remaining === 1 ? 'counter' : 'counters'}
              </strong>{' '}
              would make {who} lose the game.
            </>
          )}
        </p>
      </section>

      {hasCommanders && (
        <section className="counter-section" aria-label="Commander damage">
          <div className="counter-head">
            <h3>Commander damage</h3>
            <span className="hint">Loses at {commanderLimit} from one</span>
          </div>
          <div className="cmd-list">
            {unit.sources.map((source) => {
              const damage = unit.incoming[source.id] ?? 0;
              const danger = damage >= commanderLimit;
              const pct = Math.min(100, Math.round((damage / commanderLimit) * 100));
              const sourceColor = getColor(game.players[source.ownerIndex]?.color);
              const rowStyle = {
                '--accent': sourceColor.accent,
                '--accent-glow': sourceColor.glow,
                '--fill': `${pct}%`,
              } as CSSProperties;
              return (
                <div className={`cmd-row${danger ? ' is-danger' : ''}`} style={rowStyle} key={source.id}>
                  <span className="cmd-dot" aria-hidden="true" />
                  <div className="cmd-who">
                    <strong>{source.ownerName}</strong>
                    <small>{source.hasPartner ? source.label : 'Commander'}</small>
                  </div>
                  {canAddPartners && !source.hasPartner && (
                    <button
                      type="button"
                      className="partner-add"
                      onClick={() => onAction({ type: 'addPartner', ownerId: source.ownerId })}
                      aria-label={`Add a partner commander track for ${source.ownerName}`}
                      title={`Add a partner commander track for ${source.ownerName}`}
                    >
                      <Plus size={12} strokeWidth={2.5} />
                      Partner
                    </button>
                  )}
                  <MiniStepper
                    value={damage}
                    danger={danger}
                    onChange={(delta) =>
                      onAction({
                        type: 'commander',
                        target,
                        commanderId: source.id,
                        delta,
                      })
                    }
                    addLabel={`${source.ownerName}${source.hasPartner ? ` (${source.label.toLowerCase()})` : ''}: add one commander damage to ${unit.displayName}`}
                    removeLabel={`${source.ownerName}${source.hasPartner ? ` (${source.label.toLowerCase()})` : ''}: remove one commander damage from ${unit.displayName}`}
                  />
                </div>
              );
            })}
          </div>
          <p className="counter-note">
            {unit.kind === 'team'
              ? `Commander damage adds up across both teammates. At ${commanderLimit} or more from one commander, this team would lose.`
              : `Only combat damage from one commander counts. At ${commanderLimit} or more, this player would lose.${canAddPartners ? ' Partners count separately.' : ''}`}
          </p>
        </section>
      )}

      {unit.kind === 'player' ? (
        <section className="counter-section" aria-label="Extra counters">
          <div className="counter-head">
            <h3>Extra counters</h3>
            <span className="hint">Energy · experience · rad</span>
          </div>
          <ExtraRows
            game={game}
            playerIndex={unit.index}
            playerName={unit.displayName}
            onAction={onAction}
          />
        </section>
      ) : (
        <section className="counter-section" aria-label="Player counters">
          <div className="counter-head">
            <h3>Player counters</h3>
            <span className="hint">Tracked per teammate</span>
          </div>
          {(unit.memberIndexes ?? []).map((playerIndex) => {
            const player = game.players[playerIndex];
            if (!player) return null;
            return (
              <div className="member-extras" key={player.id}>
                <div className="member-title">
                  <span
                    className="extra-dot"
                    style={{ background: getColor(player.color).accent }}
                  />
                  {player.name}
                </div>
                <ExtraRows
                  game={game}
                  playerIndex={playerIndex}
                  playerName={player.name}
                  onAction={onAction}
                />
              </div>
            );
          })}
        </section>
      )}
    </Sheet>
  );
}
