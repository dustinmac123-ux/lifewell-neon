import { makeSetup, sanitizeSetup, type Setup } from './formats';
import type { Game } from './game';

export const STORAGE_KEY = 'lifewell.neon.store.v1';
export const UNDO_LIMIT = 40;

export type UndoEntry = {
  label: string;
  game: Game;
};

export type ActiveGame = {
  game: Game;
  undo: UndoEntry[];
};

export type Prefs = {
  keepAwake: boolean;
  haptics: boolean;
};

export type StoredState = {
  version: 1;
  setup: Setup;
  active: ActiveGame | null;
  prefs: Prefs;
};

export function initialStore(): StoredState {
  return {
    version: 1,
    setup: makeSetup('commander'),
    active: null,
    prefs: { keepAwake: true, haptics: true },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isUndoEntry(value: unknown): value is UndoEntry {
  return (
    isRecord(value) &&
    typeof value.label === 'string' &&
    isRecord(value.game) &&
    Array.isArray((value.game as Record<string, unknown>).players)
  );
}

function sanitizeActive(raw: unknown): ActiveGame | null {
  if (!isRecord(raw)) return null;
  const game = raw.game;
  if (
    !isRecord(game) ||
    !Array.isArray(game.players) ||
    !Array.isArray(game.teams) ||
    typeof game.formatName !== 'string'
  ) {
    return null;
  }
  const undo = Array.isArray(raw.undo)
    ? raw.undo.filter(isUndoEntry).slice(-UNDO_LIMIT)
    : [];
  return { game: game as unknown as Game, undo };
}

export function parseStore(raw: unknown): StoredState {
  const base = initialStore();
  if (!isRecord(raw) || raw.version !== 1) return base;
  const rawPrefs = isRecord(raw.prefs) ? raw.prefs : {};
  return {
    version: 1,
    setup: sanitizeSetup(raw.setup),
    active: sanitizeActive(raw.active),
    prefs: {
      keepAwake: typeof rawPrefs.keepAwake === 'boolean' ? rawPrefs.keepAwake : true,
      haptics: typeof rawPrefs.haptics === 'boolean' ? rawPrefs.haptics : true,
    },
  };
}

export function loadStore(): StoredState {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    if (!text) return initialStore();
    return parseStore(JSON.parse(text));
  } catch {
    return initialStore();
  }
}

export function saveStore(store: StoredState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Private mode or storage quota exceeded; continue in memory.
  }
}
