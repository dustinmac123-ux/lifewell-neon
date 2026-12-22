import { FORMAT_MAP, type FormatId } from '../formats';
import type { Game } from '../game';
import type { Prefs } from '../storage';
import { Flag, RotateFlip, Sparkles, Sun, Vibrate } from './icons';
import { Sheet } from './Sheet';

type MenuSheetProps = {
  open: boolean;
  onClose: () => void;
  game: Game;
  onRestartGame: () => void;
  onEndGame: () => void;
  prefs: Prefs;
  onPrefsChange: (patch: Partial<Prefs>) => void;
};

export function MenuSheet({
  open,
  onClose,
  game,
  onRestartGame,
  onEndGame,
  prefs,
  onPrefsChange,
}: MenuSheetProps) {
  const format = FORMAT_MAP[game.formatId as FormatId];
  const firstLife = game.startingLifeBySeat[0] ?? 0;

  let startingLife = `${firstLife} each`;
  if (game.teamMode) startingLife = `${firstLife} per team`;
  else if (game.archenemy) startingLife = `${firstLife} archenemy / 20 heroes`;

  const structure = game.teamMode
    ? '2 teams of 2'
    : game.archenemy
      ? '1 archenemy vs heroes'
      : `${game.players.length} players`;

  const rows: { label: string; value: string }[] = [
    { label: 'Format', value: game.formatName },
    { label: 'Starting life', value: startingLife },
    { label: 'Structure', value: structure },
    {
      label: 'Poison limit',
      value: `${game.poisonLimit}${game.teamMode ? ' per team' : ' per player'}`,
    },
    {
      label: 'Commander damage',
      value:
        game.commanderDamageLimit > 0
          ? `${game.commanderDamageLimit} from one commander${game.teamMode ? ' (team total)' : ''}`
          : 'Not used',
    },
  ];

  return (
    <Sheet open={open} onClose={onClose} kicker="Table options" title="This game">
      <div className="rules-box">
        <div className="rules-lines">
          {rows.map((row) => (
            <div className="rule-line" key={row.label}>
              <span>{row.label}</span>
              <strong>{row.value}</strong>
            </div>
          ))}
        </div>
        {format && <p className="menu-note">{format.rulesNote}</p>}
      </div>

      <div className="menu-grid">
        <button type="button" className="menu-item menu-item--restart" onClick={onRestartGame}>
          <span className="menu-icon menu-icon--gold" aria-hidden="true">
            <RotateFlip size={18} />
          </span>
          <span className="menu-text">
            <strong>Restart game</strong>
            <small>Reset totals with the same table.</small>
          </span>
        </button>

        <button type="button" className="menu-item menu-item--end" onClick={onEndGame}>
          <span className="menu-icon" aria-hidden="true">
            <Flag size={18} />
          </span>
          <span className="menu-text">
            <strong>End game</strong>
            <small>Clear the table and return to setup.</small>
          </span>
        </button>
      </div>

      <div className="settings-box">
        <label className="toggle-row">
          <span className="toggle-icon" aria-hidden="true">
            <RotateFlip size={18} />
          </span>
          <span className="toggle-text">
            <strong>Tabletop seating</strong>
            <small>Flip opposite-side seats 180° for across-the-table play.</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={prefs.tabletopFlip}
            onChange={(event) => onPrefsChange({ tabletopFlip: event.target.checked })}
          />
        </label>
        <label className="toggle-row">
          <span className="toggle-icon" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <span className="toggle-text">
            <strong>Ambient smoke</strong>
            <small>Subtle drifting mana mist behind each player card.</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={prefs.ambientSmoke}
            onChange={(event) => onPrefsChange({ ambientSmoke: event.target.checked })}
          />
        </label>
        <label className="toggle-row">
          <span className="toggle-icon" aria-hidden="true">
            <Sun size={18} />
          </span>
          <span className="toggle-text">
            <strong>Keep screen on</strong>
            <small>Ask this device to stay awake during the game.</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={prefs.keepAwake}
            onChange={(event) => onPrefsChange({ keepAwake: event.target.checked })}
          />
        </label>
        <label className="toggle-row">
          <span className="toggle-icon" aria-hidden="true">
            <Vibrate size={18} />
          </span>
          <span className="toggle-text">
            <strong>Haptic feedback</strong>
            <small>Short vibration on each tap when supported.</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={prefs.haptics}
            onChange={(event) => onPrefsChange({ haptics: event.target.checked })}
          />
        </label>
      </div>
    </Sheet>
  );
}
