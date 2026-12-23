import { clamp } from './formats';

/** Uniform integer RNG returning an integer in [0, maxExclusive). */
export type IntRng = (maxExclusive: number) => number;

export const DIE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;
export type DieSides = (typeof DIE_SIDES)[number];

export const MAX_DICE_COUNT = 6;
export const MAX_COIN_COUNT = 5;
export const MAX_ROLL_HISTORY = 10;
export const TIMER_PRESETS_SECONDS = [120, 300, 3000] as const;

export type CoinFace = 'heads' | 'tails';

export type DiceRollResult = {
  kind: 'dice';
  id: string;
  at: string;
  sides: DieSides;
  count: number;
  rolls: number[];
  total: number;
};

export type CoinFlipResult = {
  kind: 'coin';
  id: string;
  at: string;
  count: number;
  flips: CoinFace[];
  heads: number;
  tails: number;
};

export type HighRollParticipant = {
  id: string;
  name: string;
  color: string;
};

export type HighRollEntry = {
  participantId: string;
  name: string;
  color: string;
  value: number;
};

export type HighRollRound = {
  round: number;
  rolls: HighRollEntry[];
  highest: number;
  tiedIds: string[];
};

export type HighRollResult = {
  kind: 'high-roll';
  id: string;
  at: string;
  rounds: HighRollRound[];
  winner: HighRollParticipant;
  winningRoll: number;
  logText: string;
};

export type RollHistoryEntry = DiceRollResult | CoinFlipResult | HighRollResult;

export type TimerMode = 'stopwatch' | 'countdown';

function makeRollId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `r-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Cryptographically fair uniform integer in [0, maxExclusive) using rejection sampling
 * so there is zero modulo bias across d4..d100 and coin flips.
 */
export function cryptoIntRng(maxExclusive: number): number {
  const max = Math.floor(maxExclusive);
  if (max <= 1) return 0;

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const range = 0x100000000; // 2^32
    const limit = range - (range % max);
    const buffer = new Uint32Array(1);
    let sample = 0;
    do {
      crypto.getRandomValues(buffer);
      sample = buffer[0];
    } while (sample >= limit);
    return sample % max;
  }

  return Math.floor(Math.random() * max);
}

function safeIndex(rng: IntRng, maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const raw = Math.floor(rng(maxExclusive));
  if (!Number.isFinite(raw)) return 0;
  return ((raw % maxExclusive) + maxExclusive) % maxExclusive;
}

export function rollDice(
  sides: DieSides,
  count = 1,
  rng: IntRng = cryptoIntRng,
  now: Date = new Date(),
): DiceRollResult {
  const qty = clamp(Math.round(count), 1, MAX_DICE_COUNT);
  const rolls: number[] = [];
  let total = 0;
  for (let i = 0; i < qty; i += 1) {
    const value = safeIndex(rng, sides) + 1;
    rolls.push(value);
    total += value;
  }
  return {
    kind: 'dice',
    id: makeRollId(),
    at: now.toISOString(),
    sides,
    count: qty,
    rolls,
    total,
  };
}

export function flipCoins(
  count = 1,
  rng: IntRng = cryptoIntRng,
  now: Date = new Date(),
): CoinFlipResult {
  const qty = clamp(Math.round(count), 1, MAX_COIN_COUNT);
  const flips: CoinFace[] = [];
  let heads = 0;
  let tails = 0;
  for (let i = 0; i < qty; i += 1) {
    const face: CoinFace = safeIndex(rng, 2) === 0 ? 'heads' : 'tails';
    flips.push(face);
    if (face === 'heads') heads += 1;
    else tails += 1;
  }
  return {
    kind: 'coin',
    id: makeRollId(),
    at: now.toISOString(),
    count: qty,
    flips,
    heads,
    tails,
  };
}

const MAX_TIEBREAKER_ROUNDS = 20;

export function runHighRoll(
  participants: HighRollParticipant[],
  rng: IntRng = cryptoIntRng,
  now: Date = new Date(),
): HighRollResult | null {
  if (participants.length === 0) return null;

  const rounds: HighRollRound[] = [];
  let contenders = [...participants];
  let roundNumber = 1;
  let winner: HighRollParticipant | null = null;
  let winningRoll = 0;

  while (contenders.length > 0 && roundNumber <= MAX_TIEBREAKER_ROUNDS) {
    const rolls: HighRollEntry[] = contenders.map((participant) => ({
      participantId: participant.id,
      name: participant.name,
      color: participant.color,
      value: safeIndex(rng, 20) + 1,
    }));

    const highest = rolls.reduce((best, entry) => Math.max(best, entry.value), 0);
    const topEntries = rolls.filter((entry) => entry.value === highest);
    const tiedIds = topEntries.length > 1 ? topEntries.map((entry) => entry.participantId) : [];

    rounds.push({
      round: roundNumber,
      rolls,
      highest,
      tiedIds,
    });

    if (topEntries.length === 1) {
      const topId = topEntries[0].participantId;
      winner = contenders.find((p) => p.id === topId) ?? contenders[0];
      winningRoll = highest;
      break;
    }

    const tiedSet = new Set(tiedIds);
    contenders = contenders.filter((participant) => tiedSet.has(participant.id));
    roundNumber += 1;
  }

  // Safety fallback if a degenerate RNG tied MAX_TIEBREAKER_ROUNDS times in a row.
  if (!winner) {
    const fallbackIndex = safeIndex(rng, contenders.length);
    winner = contenders[fallbackIndex] ?? participants[0];
    const lastRound = rounds[rounds.length - 1];
    winningRoll = lastRound?.highest ?? 20;
  }

  return {
    kind: 'high-roll',
    id: makeRollId(),
    at: now.toISOString(),
    rounds,
    winner,
    winningRoll,
    logText: `High Roll: ${winner.name} goes first (rolled ${winningRoll})`,
  };
}

export function pushRollHistory(
  history: RollHistoryEntry[],
  entry: RollHistoryEntry,
): RollHistoryEntry[] {
  return [entry, ...history].slice(0, MAX_ROLL_HISTORY);
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}
