import { useState, type CSSProperties } from 'react';
import {
  COLORS,
  FORMATS,
  defaultSeatName,
  getColor,
  getFormat,
  nextColorId,
  resolveRules,
  ruleChips,
  rulesSubtitle,
  setPlayerCount,
  switchFormat,
  type Setup,
} from '../formats';
import type { Game } from '../game';
import { Sheet } from '../components/Sheet';
import {
  ArrowRight,
  BrandMark,
  Check,
  Heart,
  Info,
  Skull,
  Smartphone,
} from '../components/icons';

type HomeScreenProps = {
  setup: Setup;
  activeGame: Game | null;
  onSetupChange: (setup: Setup) => void;
  onStart: (setup: Setup) => void;
  onResume: () => void;
};

export function HomeScreen({
  setup,
  activeGame,
  onSetupChange,
  onStart,
  onResume,
}: HomeScreenProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const def = getFormat(setup.formatId);
  const rules = resolveRules(setup);
  const chips = ruleChips(rules);

  const update = (patch: Partial<Setup>) => onSetupChange({ ...setup, ...patch });
  const selectFormat = (formatId: Setup['formatId']) =>
    onSetupChange(switchFormat(setup, formatId));
  const chooseCount = (count: number) => onSetupChange(setPlayerCount(setup, count));
  const setName = (index: number, value: string) =>
    onSetupChange({
      ...setup,
      names: setup.names.map((name, i) => (i === index ? value : name)),
    });
  const cycleColor = (index: number) =>
    onSetupChange({
      ...setup,
      colors: setup.colors.map((color, i) => (i === index ? nextColorId(color) : color)),
    });

  const parseNumber = (raw: string): number => {
    if (raw.trim() === '') return 0;
    const value = Number(raw);
    return Number.isFinite(value) ? value : 0;
  };
  const changeCustomLife = (raw: string) =>
    update({ customLife: Math.min(999, Math.max(0, Math.round(parseNumber(raw)))) });
  const blurCustomLife = () => {
    if (setup.customLife < 1) update({ customLife: 20 });
  };
  const changeThreshold = (raw: string) =>
    update({
      customCommanderThreshold: Math.min(99, Math.max(0, Math.round(parseNumber(raw)))),
    });
  const blurThreshold = () => {
    if (setup.customCommanderThreshold < 1) update({ customCommanderThreshold: 21 });
  };

  const handleStart = () => {
    if (activeGame) setConfirmOpen(true);
    else onStart(setup);
  };

  const previewUnits = rules.teamMode
    ? [
        {
          key: 't1',
          name: `${setup.names[0]?.trim() || 'Player 1'} & ${setup.names[1]?.trim() || 'Player 2'}`,
          life: rules.lifeForSeat(0),
          color: getColor(setup.colors[0]),
          tag: 'Team 1',
        },
        {
          key: 't2',
          name: `${setup.names[2]?.trim() || 'Player 3'} & ${setup.names[3]?.trim() || 'Player 4'}`,
          life: rules.lifeForSeat(2),
          color: getColor(setup.colors[2]),
          tag: 'Team 2',
        },
      ]
    : Array.from({ length: setup.players }, (_, idx) => ({
        key: `p${idx}`,
        name: setup.names[idx]?.trim() || defaultSeatName(def, idx),
        life: rules.lifeForSeat(idx),
        color: getColor(setup.colors[idx]),
        tag: rules.archenemy ? (idx === 0 ? 'Archenemy' : 'Hero') : undefined,
      }));

  return (
    <div className="home">
      <div className="arcane-motes" aria-hidden="true">
        <span className="mote mote--1" />
        <span className="mote mote--2" />
        <span className="mote mote--3" />
        <span className="mote mote--4" />
        <span className="mote mote--5" />
      </div>
      <header className="home-top">
        <div className="brand">
          <BrandMark size={40} />
          <div className="brand-text">
            <span className="brand-name">Lifewell</span>
            <span className="brand-sub">MTG Life Counter</span>
          </div>
        </div>
        <span className="offline-pill">
          <span className="offline-dot" aria-hidden="true" />
          Offline ready
        </span>
      </header>

      <main className="home-grid">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">Magic: The Gathering</p>
          <h1 id="hero-title">
            Every table.
            <br />
            <em>One counter.</em>
          </h1>
          <p className="lede">
            Built for tabletop speed — track life, poison, commander damage, and partner tracks
            across every format, completely offline.
          </p>

          <div className="mana-row" aria-hidden="true">
            {COLORS.slice(0, 5).map((color, index) => (
              <span
                key={color.id}
                className="mana-orb"
                style={
                  {
                    '--orb': color.accent,
                    '--orb-glow': color.glow,
                    '--delay': `${index * 0.4}s`,
                  } as CSSProperties
                }
              />
            ))}
            <span className="mana-caption">11 formats · zero accounts</span>
          </div>

          <div className="table-preview" aria-hidden="true">
            <div className="preview-head">
              <span>Live table preview</span>
              <strong>{def.shortName}</strong>
            </div>
            <div className="preview-grid" data-count={previewUnits.length}>
              {previewUnits.map((u) => (
                <div
                  key={u.key}
                  className="preview-seat"
                  style={
                    {
                      '--accent': u.color.accent,
                      '--surface-top': u.color.surfaceTop,
                      '--surface-bottom': u.color.surfaceBottom,
                    } as CSSProperties
                  }
                >
                  <div className="preview-seat-top">
                    <span className="preview-dot" />
                    <span className="preview-name">{u.name}</span>
                  </div>
                  <span className="preview-life">{u.life}</span>
                </div>
              ))}
            </div>
          </div>

          <ul className="hero-features">
            <li>
              <span className="feature-icon" aria-hidden="true">
                <Heart size={18} />
              </span>
              <div>
                <strong>Full-zone taps & hold for ±5</strong>
                <span>Live tap-delta badges, ±1 / ±5 toggle, and 40-step undo.</span>
              </div>
            </li>
            <li>
              <span className="feature-icon" aria-hidden="true">
                <Skull size={18} />
              </span>
              <div>
                <strong>Poison, commander & partners</strong>
                <span>Visual poison pips, separate partner tracks, and 2HG shared pools.</span>
              </div>
            </li>
            <li>
              <span className="feature-icon" aria-hidden="true">
                <Smartphone size={18} />
              </span>
              <div>
                <strong>Instant & offline-first</strong>
                <span>Auto-saves locally on your device and keeps your screen awake.</span>
              </div>
            </li>
          </ul>
        </section>

        <section className="setup-panel" aria-labelledby="setup-title">
          {activeGame && (
            <div className="resume-banner">
              <div className="resume-text">
                <span className="resume-kicker">
                  <span className="live-dot" aria-hidden="true" />
                  Game in progress
                </span>
                <strong>{activeGame.formatName}</strong>
                <span>{rulesSubtitle(activeGame)}</span>
              </div>
              <button type="button" className="btn btn--gold" onClick={onResume}>
                Resume
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          <div className="setup-head">
            <div>
              <p className="panel-kicker">New game</p>
              <h2 id="setup-title">Set the table</h2>
            </div>
            <p className="setup-sub">Pick a format, tap gems to change colors, and name the seats.</p>
          </div>

          <div className="field">
            <div className="field-head">
              <span className="field-label">Format</span>
              <span className="field-aside">{FORMATS.length} presets</span>
            </div>
            <div className="format-grid" role="group" aria-label="Format">
              {FORMATS.map((format) => {
                const selected = setup.formatId === format.id;
                return (
                  <button
                    key={format.id}
                    type="button"
                    className="format-btn"
                    aria-pressed={selected}
                    onClick={() => selectFormat(format.id)}
                  >
                    <span className="fmt-top">
                      <span className="fmt-name">{format.name}</span>
                      <Check size={13} className="fmt-check" />
                    </span>
                    <span className="fmt-meta">{format.meta}</span>
                  </button>
                );
              })}
            </div>
            <div className="rules-note">
              <Info size={16} />
              <p>
                <strong>Rules.</strong> {def.rulesNote}
              </p>
            </div>
          </div>

          <div className="field">
            <div className="field-head">
              <span className="field-label">Players</span>
              {def.counts.length > 1 ? (
                <div className="count-pills" role="group" aria-label="Number of players">
                  {def.counts.map((count) => (
                    <button
                      key={count}
                      type="button"
                      aria-pressed={setup.players === count}
                      aria-label={`${count} players`}
                      onClick={() => chooseCount(count)}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="fixed-value">
                  {rules.teamMode ? '2 teams of 2' : `${def.counts[0]} players`}
                </span>
              )}
            </div>

            <div className="names-grid">
              {Array.from({ length: setup.players }, (_, index) => {
                const color = getColor(setup.colors[index]);
                const label = defaultSeatName(def, index);
                const teamTag = rules.teamMode ? (index < 2 ? 'T1' : 'T2') : null;
                return (
                  <div className="name-row" key={index}>
                    <button
                      type="button"
                      className="color-cycle"
                      style={
                        {
                          '--accent': color.accent,
                          '--accent-glow': color.glow,
                          '--accent-soft': color.soft,
                        } as CSSProperties
                      }
                      onClick={() => cycleColor(index)}
                      aria-label={`Change ${label} color. Current color: ${color.name}`}
                      title={`Color: ${color.name} · tap to cycle`}
                    >
                      <span className="color-dot" aria-hidden="true" />
                    </button>
                    <input
                      type="text"
                      maxLength={20}
                      value={setup.names[index] ?? ''}
                      placeholder={label}
                      onChange={(event) => setName(index, event.target.value)}
                      aria-label={`${label} name`}
                      autoComplete="off"
                      autoCapitalize="words"
                      spellCheck={false}
                    />
                    {teamTag && <span className="seat-badge">{teamTag}</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {rules.custom && (
            <div className="house-box">
              <div className="house-field">
                <label htmlFor="custom-life">Starting life</label>
                <div className="number-input">
                  <input
                    id="custom-life"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={999}
                    value={setup.customLife || ''}
                    placeholder="20"
                    onChange={(event) => changeCustomLife(event.target.value)}
                    onBlur={blurCustomLife}
                  />
                  <span>each</span>
                </div>
              </div>

              <label className="toggle-row house-toggle">
                <span className="toggle-text">
                  <strong>Commander damage</strong>
                  <small>Track combat damage from each commander & allow partners.</small>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  className="switch"
                  checked={setup.customCommander}
                  onChange={(event) => update({ customCommander: event.target.checked })}
                />
              </label>

              {setup.customCommander && (
                <div className="house-field">
                  <label htmlFor="custom-cmdr">Commander damage limit</label>
                  <div className="number-input">
                    <input
                      id="custom-cmdr"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={99}
                      value={setup.customCommanderThreshold || ''}
                      placeholder="21"
                      onChange={(event) => changeThreshold(event.target.value)}
                      onBlur={blurThreshold}
                    />
                    <span>from one</span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="rule-chips" aria-label="Game summary">
            {chips.map((chip) => (
              <span key={chip}>{chip}</span>
            ))}
          </div>

          <button type="button" className="start-btn" onClick={handleStart}>
            <span className="start-text">
              <strong>Start game</strong>
              <small>{chips.slice(0, 3).join(' · ')}</small>
            </span>
            <span className="start-icon" aria-hidden="true">
              <ArrowRight size={20} />
            </span>
          </button>
        </section>
      </main>

      <footer className="home-foot">
        Lifewell is an unofficial fan-made life counter. Not affiliated with Wizards of the Coast.
        Magic: The Gathering is a trademark of Wizards of the Coast.
      </footer>

      <Sheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        kicker="New game"
        title="Replace current game?"
      >
        <p className="sheet-lede">
          Your current {activeGame?.formatName ?? ''} game has not ended. Starting a new game will
          replace it.
        </p>
        <div className="sheet-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setConfirmOpen(false);
              onStart(setup);
            }}
          >
            Start new game
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setConfirmOpen(false)}
          >
            Keep current game
          </button>
        </div>
      </Sheet>
    </div>
  );
}
