import {
  clamp,
  COLOR_MAP,
  COLORS,
  FORMAT_MAP,
  makeSetup,
  MAX_PLAYERS,
  sanitizeSetup,
  type FormatId,
  type Setup,
} from './formats';
import {
  COUNTER_MAX,
  JEWEL_COLOR_MAP,
  LIFE_MAX,
  LIFE_MIN,
  MAX_CUSTOM_TOKENS,
  MAX_LOG_ENTRIES,
  type CustomToken,
  type DayNightState,
  type Game,
  type GameLogEntry,
  type JewelColor,
  type LogKind,
  type PlayerState,
  type TeamState,
} from './game';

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
  tabletopFlip: boolean;
  ambientSmoke: boolean;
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
    prefs: { keepAwake: true, haptics: true, tabletopFlip: true, ambientSmoke: true },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function finiteInt(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return clamp(Math.round(value), min, max);
}

function sanitizeDamageMap(raw: unknown): Record<string, number> | null {
  if (!isRecord(raw)) return null;
  const result: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!key) continue;
    const amount = finiteInt(val, 0, COUNTER_MAX);
    if (amount === null) return null;
    result[key] = amount;
  }
  return result;
}

function sanitizeCustomTokens(raw: unknown): CustomToken[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) return null;
  const tokens: CustomToken[] = [];
  const seenIds = new Set<string>();
  for (const item of raw.slice(0, MAX_CUSTOM_TOKENS)) {
    if (!isRecord(item)) return null;
    if (typeof item.id !== 'string' || !item.id.trim() || seenIds.has(item.id)) return null;
    if (typeof item.name !== 'string' || !item.name.trim()) return null;
    const count = finiteInt(item.count, 0, COUNTER_MAX);
    if (count === null) return null;
    const color: JewelColor =
      typeof item.color === 'string' && item.color in JEWEL_COLOR_MAP
        ? (item.color as JewelColor)
        : 'topaz';
    seenIds.add(item.id);
    tokens.push({
      id: item.id,
      name: item.name.trim().slice(0, 18),
      color,
      count,
    });
  }
  return tokens;
}

function sanitizePlayer(raw: unknown, index: number): PlayerState | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (typeof raw.name !== 'string' || !raw.name.trim()) return null;

  const life = finiteInt(raw.life, LIFE_MIN, LIFE_MAX);
  const poison = finiteInt(raw.poison, 0, COUNTER_MAX);
  const energy = finiteInt(raw.energy, 0, COUNTER_MAX);
  const experience = finiteInt(raw.experience, 0, COUNTER_MAX);
  const rad = finiteInt(raw.rad, 0, COUNTER_MAX);
  if (
    life === null ||
    poison === null ||
    energy === null ||
    experience === null ||
    rad === null
  ) {
    return null;
  }

  if (
    !Array.isArray(raw.commanders) ||
    raw.commanders.length < 1 ||
    raw.commanders.length > 2 ||
    !raw.commanders.every((id) => typeof id === 'string' && id.trim().length > 0)
  ) {
    return null;
  }

  const commanderDamage = sanitizeDamageMap(raw.commanderDamage);
  if (!commanderDamage) return null;

  const customTokens = sanitizeCustomTokens(raw.customTokens);
  if (!customTokens) return null;

  const color =
    typeof raw.color === 'string' && raw.color in COLOR_MAP
      ? raw.color
      : COLORS[index % COLORS.length].id;

  return {
    id: raw.id,
    name: raw.name.slice(0, 20),
    color,
    life,
    poison,
    energy,
    experience,
    rad,
    citysBlessing: typeof raw.citysBlessing === 'boolean' ? raw.citysBlessing : false,
    commanders: [...(raw.commanders as string[])],
    commanderDamage,
    customTokens,
  };
}

function sanitizeTeam(raw: unknown, playerIdSet: Set<string>): TeamState | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (typeof raw.name !== 'string' || !raw.name.trim()) return null;

  if (
    !Array.isArray(raw.playerIds) ||
    raw.playerIds.length === 0 ||
    !raw.playerIds.every((id) => typeof id === 'string' && playerIdSet.has(id))
  ) {
    return null;
  }

  const life = finiteInt(raw.life, LIFE_MIN, LIFE_MAX);
  const poison = finiteInt(raw.poison, 0, COUNTER_MAX);
  const commanderDamage = sanitizeDamageMap(raw.commanderDamage);
  if (life === null || poison === null || !commanderDamage) return null;

  return {
    id: raw.id,
    name: raw.name.slice(0, 20),
    playerIds: [...(raw.playerIds as string[])],
    life,
    poison,
    commanderDamage,
  };
}

const VALID_LOG_KINDS = new Set<LogKind>([
  'life-gain',
  'life-loss',
  'poison',
  'commander',
  'token',
  'extra',
  'partner',
  'designation',
  'roll',
]);

function sanitizeLog(raw: unknown): GameLogEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: GameLogEntry[] = [];
  for (const item of raw.slice(0, MAX_LOG_ENTRIES)) {
    if (!isRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      typeof item.at !== 'string' ||
      typeof item.kind !== 'string' ||
      !VALID_LOG_KINDS.has(item.kind as LogKind) ||
      typeof item.actor !== 'string' ||
      typeof item.text !== 'string'
    ) {
      continue;
    }
    entries.push({
      id: item.id,
      at: item.at,
      kind: item.kind as LogKind,
      actor: item.actor,
      color: typeof item.color === 'string' && item.color in COLOR_MAP ? item.color : COLORS[0].id,
      text: item.text,
      ...(typeof item.total === 'number' && Number.isFinite(item.total) ? { total: item.total } : {}),
    });
  }
  return entries;
}

export function sanitizeGame(raw: unknown): Game | null {
  if (!isRecord(raw)) return null;

  if (typeof raw.formatId !== 'string' || !(raw.formatId in FORMAT_MAP)) return null;
  const formatId = raw.formatId as FormatId;
  const formatDef = FORMAT_MAP[formatId];

  if (typeof raw.teamMode !== 'boolean' || typeof raw.archenemy !== 'boolean') return null;

  const poisonLimit = finiteInt(raw.poisonLimit, 1, COUNTER_MAX);
  const commanderDamageLimit = finiteInt(raw.commanderDamageLimit, 0, COUNTER_MAX);
  if (poisonLimit === null || commanderDamageLimit === null) return null;

  if (
    !Array.isArray(raw.players) ||
    raw.players.length < 2 ||
    raw.players.length > MAX_PLAYERS
  ) {
    return null;
  }

  const players: PlayerState[] = [];
  const playerIds = new Set<string>();
  for (let i = 0; i < raw.players.length; i += 1) {
    const player = sanitizePlayer(raw.players[i], i);
    if (!player || playerIds.has(player.id)) return null;
    playerIds.add(player.id);
    players.push(player);
  }

  let teams: TeamState[] = [];
  if (raw.teamMode) {
    if (!Array.isArray(raw.teams) || raw.teams.length < 2) return null;
    for (const rawTeam of raw.teams) {
      const team = sanitizeTeam(rawTeam, playerIds);
      if (!team) return null;
      teams.push(team);
    }
  }

  const nowIso = new Date().toISOString();
  const startingLifeBySeat =
    Array.isArray(raw.startingLifeBySeat) &&
    raw.startingLifeBySeat.length === players.length &&
    raw.startingLifeBySeat.every((n) => typeof n === 'number' && Number.isFinite(n))
      ? (raw.startingLifeBySeat as number[]).map((n) => clamp(Math.round(n), 1, 999))
      : players.map((p) => (raw.teamMode ? teams[0]?.life ?? 30 : Math.max(1, p.life)));

  const validUnitIds = new Set(
    raw.teamMode ? teams.map((team) => team.id) : players.map((player) => player.id),
  );
  const monarchUnitId =
    typeof raw.monarchUnitId === 'string' && validUnitIds.has(raw.monarchUnitId)
      ? raw.monarchUnitId
      : null;
  const initiativeUnitId =
    typeof raw.initiativeUnitId === 'string' && validUnitIds.has(raw.initiativeUnitId)
      ? raw.initiativeUnitId
      : null;
  const dayNight: DayNightState =
    raw.dayNight === 'day' || raw.dayNight === 'night' ? raw.dayNight : null;

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : `restored-${Date.now()}`,
    formatId,
    formatName:
      typeof raw.formatName === 'string' && raw.formatName.trim()
        ? raw.formatName
        : formatDef.name,
    teamMode: raw.teamMode,
    archenemy: raw.archenemy,
    startedAt: typeof raw.startedAt === 'string' ? raw.startedAt : nowIso,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : nowIso,
    poisonLimit,
    commanderDamageLimit,
    startingLifeBySeat,
    players,
    teams,
    monarchUnitId,
    initiativeUnitId,
    dayNight,
    log: sanitizeLog(raw.log),
  };
}

function sanitizeUndoEntry(raw: unknown): UndoEntry | null {
  if (!isRecord(raw) || typeof raw.label !== 'string') return null;
  const game = sanitizeGame(raw.game);
  if (!game) return null;
  return { label: raw.label, game };
}

function sanitizeActive(raw: unknown): ActiveGame | null {
  if (!isRecord(raw)) return null;
  const game = sanitizeGame(raw.game);
  if (!game) return null;
  const undo: UndoEntry[] = [];
  if (Array.isArray(raw.undo)) {
    for (const entry of raw.undo) {
      const clean = sanitizeUndoEntry(entry);
      if (clean) undo.push(clean);
    }
  }
  return { game, undo: undo.slice(-UNDO_LIMIT) };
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
      tabletopFlip: typeof rawPrefs.tabletopFlip === 'boolean' ? rawPrefs.tabletopFlip : true,
      ambientSmoke: typeof rawPrefs.ambientSmoke === 'boolean' ? rawPrefs.ambientSmoke : true,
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

export function clearStore(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors.
  }
}
