import { useState, type CSSProperties } from 'react';
import { getColor } from '../formats';
import type { DayNightState, Game, GameAction, GameLogEntry, UnitView } from '../game';
import {
  DIE_SIDES,
  flipCoins,
  formatDuration,
  MAX_COIN_COUNT,
  MAX_DICE_COUNT,
  pushRollHistory,
  rollDice,
  runHighRoll,
  TIMER_PRESETS_SECONDS,
  type CoinFlipResult,
  type DiceRollResult,
  type DieSides,
  type HighRollResult,
  type RollHistoryEntry,
  type TimerMode,
} from '../tabletop';
import {
  CitySigil,
  Clock,
  Coin,
  Compass,
  Crown,
  D20,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Trophy,
} from './icons';
import { Sheet } from './Sheet';

export type ToolsTab = 'roll' | 'designations' | 'timer';

export type MatchTimerState = {
  visible: boolean;
  mode: TimerMode;
  presetSeconds: number;
  running: boolean;
  seconds: number;
};

type TabletopToolsSheetProps = {
  open: boolean;
  initialTab: ToolsTab;
  onClose: () => void;
  game: Game;
  units: UnitView[];
  onAction: (action: GameAction) => void;
  onLogEntry: (entry: Omit<GameLogEntry, 'id' | 'at'>) => void;
  timer: MatchTimerState;
  onTimerMode: (mode: TimerMode) => void;
  onTimerPreset: (seconds: number) => void;
  onTimerToggleRun: () => void;
  onTimerReset: () => void;
  onTimerToggleVisible: (visible: boolean) => void;
};

function formatHistoryTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function presetLabel(seconds: number): { short: string; sub: string } {
  if (seconds === 120) return { short: '2m', sub: 'Turn' };
  if (seconds === 300) return { short: '5m', sub: 'Quick' };
  return { short: '50m', sub: 'Swiss' };
}

export function TabletopToolsSheet({
  open,
  initialTab,
  onClose,
  game,
  units,
  onAction,
  onLogEntry,
  timer,
  onTimerMode,
  onTimerPreset,
  onTimerToggleRun,
  onTimerReset,
  onTimerToggleVisible,
}: TabletopToolsSheetProps) {
  const [tab, setTab] = useState<ToolsTab>(initialTab);
  const [lastOpenKey, setLastOpenKey] = useState<string>('');
  const [diceQty, setDiceQty] = useState<number>(1);
  const [coinQty, setCoinQty] = useState<number>(1);
  const [lastDice, setLastDice] = useState<DiceRollResult | null>(null);
  const [lastCoin, setLastCoin] = useState<CoinFlipResult | null>(null);
  const [lastHighRoll, setLastHighRoll] = useState<HighRollResult | null>(null);
  const [history, setHistory] = useState<RollHistoryEntry[]>([]);

  // Sync active tab whenever the sheet opens with an explicit target tab (e.g. clicking the top-bar Timer pill).
  const openKey = open ? `open:${initialTab}` : 'closed';
  if (openKey !== lastOpenKey) {
    setLastOpenKey(openKey);
    if (open) setTab(initialTab);
  }

  const activeDesignationsCount =
    (game.monarchUnitId ? 1 : 0) +
    (game.initiativeUnitId ? 1 : 0) +
    (game.dayNight ? 1 : 0);

  const timerExpired = timer.mode === 'countdown' && timer.seconds === 0 && !timer.running;

  const handleHighRoll = () => {
    const alive = units.filter((u) => !u.out);
    const pool = alive.length > 0 ? alive : units;
    const result = runHighRoll(
      pool.map((u) => ({ id: u.id, name: u.displayName, color: u.color })),
    );
    if (!result) return;
    setLastHighRoll(result);
    setHistory((prev) => pushRollHistory(prev, result));
    onLogEntry({
      kind: 'roll',
      actor: 'Table',
      color: result.winner.color,
      text: result.logText,
    });
  };

  const handleRollDice = (sides: DieSides) => {
    const result = rollDice(sides, diceQty);
    setLastDice(result);
    setHistory((prev) => pushRollHistory(prev, result));
  };

  const handleFlipCoins = () => {
    const result = flipCoins(coinQty);
    setLastCoin(result);
    setHistory((prev) => pushRollHistory(prev, result));
  };

  const monarchUnit = units.find((u) => u.isMonarch) ?? null;
  const initiativeUnit = units.find((u) => u.hasInitiative) ?? null;

  return (
    <Sheet open={open} onClose={onClose} kicker="Tabletop tools" title="Dice, table & clock">
      <div className="tools-tabs" role="tablist" aria-label="Tabletop tool sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'roll'}
          className="tools-tab"
          onClick={() => setTab('roll')}
        >
          <D20 size={15} />
          <span>Dice &amp; Roll</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'designations'}
          className="tools-tab"
          onClick={() => setTab('designations')}
        >
          <Crown size={15} />
          <span>Table</span>
          {activeDesignationsCount > 0 && (
            <span className="tools-tab-badge">{activeDesignationsCount}</span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'timer'}
          className="tools-tab"
          onClick={() => setTab('timer')}
        >
          <Clock size={15} />
          <span>Timer</span>
          {timer.running && <span className="tools-tab-live" aria-hidden="true" />}
        </button>
      </div>

      {tab === 'roll' && (
        <>
          <section className="counter-section" aria-label="Who goes first high roll">
            <div className="counter-head">
              <h3>Who goes first?</h3>
              <span className="hint">Fair d20 · auto tie-breaker</span>
            </div>

            <button type="button" className="btn btn--gold highroll-btn" onClick={handleHighRoll}>
              <D20 size={17} />
              <span>{lastHighRoll ? 'Re-roll d20 for pod' : 'High-roll d20 for pod'}</span>
            </button>

            {lastHighRoll && (
              <div className="highroll-result" role="status" aria-live="polite">
                <div className="highroll-winner">
                  <Trophy size={15} />
                  <span>
                    <strong>{lastHighRoll.winner.name}</strong> goes first (rolled{' '}
                    <strong>{lastHighRoll.winningRoll}</strong>)
                  </span>
                </div>

                {lastHighRoll.rounds.map((round) => (
                  <div className="highroll-round" key={round.round}>
                    {lastHighRoll.rounds.length > 1 && (
                      <div className="highroll-round-label">
                        {round.round === 1 ? 'Round 1' : `Tie-breaker · Round ${round.round}`}
                      </div>
                    )}
                    <div className="highroll-chips">
                      {round.rolls.map((entry) => {
                        const c = getColor(entry.color);
                        const isWinner =
                          round.round === lastHighRoll.rounds.length &&
                          entry.participantId === lastHighRoll.winner.id;
                        const isTied = round.tiedIds.includes(entry.participantId);
                        return (
                          <div
                            key={`${round.round}-${entry.participantId}`}
                            className={`highroll-chip${isWinner ? ' is-winner' : isTied ? ' is-tied' : ''}`}
                            style={{ '--accent': c.accent } as CSSProperties}
                          >
                            <span className="highroll-dot" aria-hidden="true" />
                            <span className="highroll-name">{entry.name}</span>
                            <strong className="highroll-val">{entry.value}</strong>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="counter-section" aria-label="Dice roller">
            <div className="counter-head">
              <h3>Dice roller</h3>
              <div className="qty-pills" role="group" aria-label="Number of dice">
                {Array.from({ length: MAX_DICE_COUNT }, (_, idx) => {
                  const qty = idx + 1;
                  return (
                    <button
                      key={qty}
                      type="button"
                      aria-pressed={diceQty === qty}
                      onClick={() => setDiceQty(qty)}
                    >
                      {qty}×
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="dice-grid">
              {DIE_SIDES.map((sides) => (
                <button
                  key={sides}
                  type="button"
                  className={`die-btn${lastDice?.sides === sides ? ' is-active' : ''}`}
                  onClick={() => handleRollDice(sides)}
                >
                  d{sides}
                </button>
              ))}
            </div>

            {lastDice && (
              <div className="roll-output" role="status" aria-live="polite">
                <div className="roll-output-head">
                  <span className="roll-formula">
                    {lastDice.count}d{lastDice.sides}
                  </span>
                  {lastDice.count > 1 && (
                    <span className="roll-total">
                      Total <strong>{lastDice.total}</strong>
                    </span>
                  )}
                </div>
                <div className="roll-chips">
                  {lastDice.rolls.map((value, idx) => {
                    const isCritMax = value === lastDice.sides;
                    const isCritMin = value === 1 && lastDice.sides > 4;
                    return (
                      <span
                        key={`${lastDice.id}-${idx}`}
                        className={`roll-chip${isCritMax ? ' is-max' : isCritMin ? ' is-min' : ''}`}
                      >
                        {value}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          <section className="counter-section" aria-label="Coin flip">
            <div className="counter-head">
              <h3>Coin flip</h3>
              <div className="qty-pills" role="group" aria-label="Number of coins">
                {Array.from({ length: MAX_COIN_COUNT }, (_, idx) => {
                  const qty = idx + 1;
                  return (
                    <button
                      key={qty}
                      type="button"
                      aria-pressed={coinQty === qty}
                      onClick={() => setCoinQty(qty)}
                    >
                      {qty}×
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="button" className="btn btn--ghost coin-btn" onClick={handleFlipCoins}>
              <Coin size={17} />
              <span>Flip {coinQty === 1 ? 'coin' : `${coinQty} coins`}</span>
            </button>

            {lastCoin && (
              <div className="roll-output" role="status" aria-live="polite">
                {lastCoin.count > 1 && (
                  <div className="roll-output-head">
                    <span className="roll-formula">{lastCoin.count} flips</span>
                    <span className="roll-total">
                      <strong>{lastCoin.heads}</strong> Heads · <strong>{lastCoin.tails}</strong>{' '}
                      Tails
                    </span>
                  </div>
                )}
                <div className="roll-chips">
                  {lastCoin.flips.map((face, idx) => (
                    <span
                      key={`${lastCoin.id}-${idx}`}
                      className={`coin-chip coin-chip--${face}`}
                    >
                      {face === 'heads' ? 'Heads' : 'Tails'}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {history.length > 0 && (
            <section className="counter-section" aria-label="Recent roll history">
              <div className="counter-head">
                <h3>Recent rolls</h3>
                <button
                  type="button"
                  className="text-action"
                  onClick={() => setHistory([])}
                >
                  Clear
                </button>
              </div>
              <ol className="roll-history">
                {history.map((item) => (
                  <li key={item.id} className="roll-history-item">
                    <span className="roll-history-main">
                      {item.kind === 'dice' && (
                        <>
                          <strong>
                            {item.count}d{item.sides}
                          </strong>
                          <span>
                            {item.rolls.join(', ')}
                            {item.count > 1 ? ` = ${item.total}` : ''}
                          </span>
                        </>
                      )}
                      {item.kind === 'coin' && (
                        <>
                          <strong>
                            {item.count === 1 ? 'Coin' : `${item.count} Coins`}
                          </strong>
                          <span>
                            {item.flips.map((f) => (f === 'heads' ? 'H' : 'T')).join(' · ')}
                          </span>
                        </>
                      )}
                      {item.kind === 'high-roll' && (
                        <>
                          <strong>High Roll</strong>
                          <span>
                            {item.winner.name} ({item.winningRoll})
                            {item.rounds.length > 1
                              ? ` · ${item.rounds.length} rds`
                              : ''}
                          </span>
                        </>
                      )}
                    </span>
                    <time className="roll-history-time">{formatHistoryTime(item.at)}</time>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}

      {tab === 'designations' && (
        <>
          <section className="counter-section" aria-label="Monarch designation">
            <div className="counter-head">
              <h3>The Monarch</h3>
              <span className="hint">
                {monarchUnit ? monarchUnit.displayName : 'Unclaimed'}
              </span>
            </div>
            <div className="seat-picker">
              {units.map((unit) => {
                const c = getColor(unit.color);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    className="seat-pick-btn seat-pick-btn--monarch"
                    aria-pressed={unit.isMonarch}
                    style={{ '--accent': c.accent } as CSSProperties}
                    onClick={() =>
                      onAction({
                        type: 'setMonarch',
                        unitId: unit.isMonarch ? null : unit.id,
                      })
                    }
                  >
                    <span className="seat-pick-dot" aria-hidden="true" />
                    <span className="seat-pick-name">{unit.displayName}</span>
                    {unit.isMonarch && <Crown size={13} className="seat-pick-icon" />}
                  </button>
                );
              })}
              <button
                type="button"
                className="seat-pick-btn seat-pick-btn--clear"
                aria-pressed={game.monarchUnitId === null}
                onClick={() => onAction({ type: 'setMonarch', unitId: null })}
              >
                <span className="seat-pick-name">None</span>
              </button>
            </div>
          </section>

          <section className="counter-section" aria-label="The Initiative designation">
            <div className="counter-head">
              <h3>The Initiative</h3>
              <span className="hint">
                {initiativeUnit ? initiativeUnit.displayName : 'Unclaimed'}
              </span>
            </div>
            <div className="seat-picker">
              {units.map((unit) => {
                const c = getColor(unit.color);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    className="seat-pick-btn seat-pick-btn--initiative"
                    aria-pressed={unit.hasInitiative}
                    style={{ '--accent': c.accent } as CSSProperties}
                    onClick={() =>
                      onAction({
                        type: 'setInitiative',
                        unitId: unit.hasInitiative ? null : unit.id,
                      })
                    }
                  >
                    <span className="seat-pick-dot" aria-hidden="true" />
                    <span className="seat-pick-name">{unit.displayName}</span>
                    {unit.hasInitiative && <Compass size={13} className="seat-pick-icon" />}
                  </button>
                );
              })}
              <button
                type="button"
                className="seat-pick-btn seat-pick-btn--clear"
                aria-pressed={game.initiativeUnitId === null}
                onClick={() => onAction({ type: 'setInitiative', unitId: null })}
              >
                <span className="seat-pick-name">None</span>
              </button>
            </div>
          </section>

          <section className="counter-section" aria-label="Day and Night tracker">
            <div className="counter-head">
              <h3>Day / Night</h3>
              <span className="hint">
                {game.dayNight === 'day'
                  ? 'Daybound active'
                  : game.dayNight === 'night'
                    ? 'Nightbound active'
                    : 'Inactive'}
              </span>
            </div>
            <div className="daynight-group" role="group" aria-label="Set Day or Night">
              {(
                [
                  { value: null, label: 'Off' },
                  { value: 'day', label: 'Day' },
                  { value: 'night', label: 'Night' },
                ] as { value: DayNightState; label: string }[]
              ).map((option) => (
                <button
                  key={option.label}
                  type="button"
                  className={`daynight-btn${option.value ? ` daynight-btn--${option.value}` : ''}`}
                  aria-pressed={game.dayNight === option.value}
                  onClick={() => onAction({ type: 'setDayNight', value: option.value })}
                >
                  {option.value === 'day' && <Sun size={15} />}
                  {option.value === 'night' && <Moon size={15} />}
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
            <p className="counter-note">
              When active, a clickable Day / Night badge appears in the top bar for one-tap
              switching.
            </p>
          </section>

          <section className="counter-section" aria-label="City's Blessing">
            <div className="counter-head">
              <h3>City&apos;s Blessing</h3>
              <span className="hint">Ascend · per player</span>
            </div>
            <div className="seat-picker">
              {game.players.map((player, index) => {
                const c = getColor(player.color);
                return (
                  <button
                    key={player.id}
                    type="button"
                    className="seat-pick-btn seat-pick-btn--blessing"
                    aria-pressed={player.citysBlessing}
                    style={{ '--accent': c.accent } as CSSProperties}
                    onClick={() => onAction({ type: 'citysBlessing', playerIndex: index })}
                  >
                    <span className="seat-pick-dot" aria-hidden="true" />
                    <span className="seat-pick-name">{player.name}</span>
                    {player.citysBlessing && <CitySigil size={13} className="seat-pick-icon" />}
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}

      {tab === 'timer' && (
        <section className="counter-section timer-panel" aria-label="Turn and match timer">
          <div className="timer-mode-row" role="group" aria-label="Timer mode">
            <button
              type="button"
              className="timer-mode-btn"
              aria-pressed={timer.mode === 'countdown'}
              onClick={() => onTimerMode('countdown')}
            >
              Countdown
            </button>
            <button
              type="button"
              className="timer-mode-btn"
              aria-pressed={timer.mode === 'stopwatch'}
              onClick={() => onTimerMode('stopwatch')}
            >
              Stopwatch
            </button>
          </div>

          <div
            className={`timer-readout${timer.running ? ' is-running' : ''}${timerExpired ? ' is-expired' : ''}`}
          >
            <output className="timer-clock" aria-live="off">
              {formatDuration(timer.seconds)}
            </output>
            <span className="timer-status">
              {timerExpired ? (
                <>
                  <span className="timer-expired-dot" aria-hidden="true" />
                  Time&apos;s up
                </>
              ) : timer.running ? (
                'Running'
              ) : (
                'Paused'
              )}
            </span>
          </div>

          {timer.mode === 'countdown' && (
            <div className="timer-presets" role="group" aria-label="Countdown presets">
              {TIMER_PRESETS_SECONDS.map((seconds) => {
                const meta = presetLabel(seconds);
                return (
                  <button
                    key={seconds}
                    type="button"
                    className="timer-preset-btn"
                    aria-pressed={timer.presetSeconds === seconds}
                    onClick={() => onTimerPreset(seconds)}
                  >
                    <strong>{meta.short}</strong>
                    <small>{meta.sub}</small>
                  </button>
                );
              })}
            </div>
          )}

          <div className="timer-controls">
            <button
              type="button"
              className="btn btn--gold"
              onClick={onTimerToggleRun}
            >
              {timer.running ? <Pause size={16} /> : <Play size={16} />}
              <span>{timer.running ? 'Pause' : timerExpired ? 'Restart' : 'Start'}</span>
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onTimerReset}
            >
              <RotateCcw size={16} />
              <span>Reset</span>
            </button>
          </div>

          <label className="toggle-row timer-bar-toggle">
            <span className="toggle-text">
              <strong>Show in top bar</strong>
              <small>Pin a compact live clock pill while playing. Zero drain when paused.</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={timer.visible}
              onChange={(event) => onTimerToggleVisible(event.target.checked)}
            />
          </label>
        </section>
      )}
    </Sheet>
  );
}
