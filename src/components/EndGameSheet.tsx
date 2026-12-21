import { getAutomaticOutcome, type Game } from '../game';
import { Trophy } from './icons';
import { Sheet } from './Sheet';

type EndGameSheetProps = {
  open: boolean;
  onClose: () => void;
  game: Game;
  onFinish: () => void;
};

export function EndGameSheet({ open, onClose, game, onFinish }: EndGameSheetProps) {
  const automatic = getAutomaticOutcome(game);

  return (
    <Sheet open={open} onClose={onClose} kicker="End game" title="End this game?">
      {automatic && (
        <div className={`end-result${automatic.kind === 'draw' ? ' is-draw' : ''}`}>
          <span className="end-result-kicker">
            <Trophy size={14} />
            Automatic result
          </span>
          <strong>{automatic.label}</strong>
        </div>
      )}
      <p className="sheet-lede">
        {automatic?.kind === 'draw'
          ? 'Every seat would lose, so the game ends in a draw. '
          : automatic
            ? `${automatic.label}. `
            : 'The game is still active. '}
        Ending the game clears the current table and returns to setup.
      </p>
      <div className="sheet-actions">
        <button type="button" className="btn btn--primary" onClick={onFinish}>
          End game
        </button>
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          Keep playing
        </button>
      </div>
    </Sheet>
  );
}
