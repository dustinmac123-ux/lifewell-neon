export type FormatId =
  | 'constructed'
  | 'commander'
  | 'brawl'
  | 'twohg'
  | 'twohg-commander'
  | 'oathbreaker'
  | 'duel-commander'
  | 'canadian-highlander'
  | 'archenemy'
  | 'pauper-commander'
  | 'custom';

export type FormatDef = {
  id: FormatId;
  name: string;
  shortName: string;
  meta: string;
  rulesNote: string;
  life: number | ((playerCount: number) => number);
  counts: number[];
  defaultCount: number;
  teamMode?: boolean;
  archenemy?: boolean;
  poison: number;
  commanderDamage: number;
  allowsPartners?: boolean;
  custom?: boolean;
};

export const MAX_PLAYERS = 6;

export const FORMATS: FormatDef[] = [
  {
    id: 'constructed',
    name: 'Constructed & Limited',
    shortName: 'Constructed',
    meta: '20 life · 1v1',
    rulesNote:
      'Standard, Pioneer, Modern, Legacy, Vintage, Pauper, Draft, and Sealed are 1v1 games. Each player starts at 20 life and loses at 10 poison counters. Use Custom for casual multiplayer.',
    life: 20,
    counts: [2],
    defaultCount: 2,
    poison: 10,
    commanderDamage: 0,
  },
  {
    id: 'commander',
    name: 'Commander',
    shortName: 'Commander',
    meta: '40 life · 2–6p · cmdr 21',
    rulesNote:
      'Every player starts at 40 life. Being dealt 21 or more combat damage by a single commander loses the game. Partner commanders are tracked separately.',
    life: 40,
    counts: [2, 3, 4, 5, 6],
    defaultCount: 4,
    poison: 10,
    commanderDamage: 21,
    allowsPartners: true,
  },
  {
    id: 'brawl',
    name: 'Brawl',
    shortName: 'Brawl',
    meta: '25 or 30 life · 2–6p',
    rulesNote:
      'Two players start at 25 life; three or more start at 30 life. Brawl does not use the commander damage rule. Poison loses at 10.',
    life: (count) => (count === 2 ? 25 : 30),
    counts: [2, 3, 4, 5, 6],
    defaultCount: 2,
    poison: 10,
    commanderDamage: 0,
  },
  {
    id: 'twohg',
    name: 'Two-Headed Giant',
    shortName: '2HG',
    meta: '30 shared · 2v2 · poison 15',
    rulesNote:
      'Two teams of two share a single 30-life pool and a shared poison total (loses at 15). Energy, experience, and rad counters stay individual per player.',
    life: 30,
    counts: [4],
    defaultCount: 4,
    teamMode: true,
    poison: 15,
    commanderDamage: 0,
  },
  {
    id: 'twohg-commander',
    name: 'Two-Headed Giant Commander',
    shortName: '2HG Cmdr',
    meta: '60 shared · 2v2 · cmdr 21',
    rulesNote:
      'Each team shares 60 life and one poison pool (loses at 15). Commander damage adds up across both teammates: 21 from a single commander defeats the team. Partners count separately.',
    life: 60,
    counts: [4],
    defaultCount: 4,
    teamMode: true,
    poison: 15,
    commanderDamage: 21,
    allowsPartners: true,
  },
  {
    id: 'oathbreaker',
    name: 'Oathbreaker',
    shortName: 'Oathbreaker',
    meta: '20 life · 3–5p',
    rulesNote:
      'A 3 to 5 player free-for-all starting at 20 life. Oathbreaker does not use the commander damage rule. Poison loses at 10.',
    life: 20,
    counts: [3, 4, 5],
    defaultCount: 4,
    poison: 10,
    commanderDamage: 0,
  },
  {
    id: 'duel-commander',
    name: 'Duel Commander',
    shortName: 'Duel Cmdr',
    meta: '20 life · 1v1',
    rulesNote:
      'Competitive 1v1 Commander at 20 life. Duel Commander does not use the commander damage rule. Poison loses at 10.',
    life: 20,
    counts: [2],
    defaultCount: 2,
    poison: 10,
    commanderDamage: 0,
  },
  {
    id: 'canadian-highlander',
    name: 'Canadian Highlander',
    shortName: 'Canlander',
    meta: '20 life · 1v1 · singleton',
    rulesNote:
      '100-card singleton 1v1 starting at 20 life with no commanders. Poison loses at 10.',
    life: 20,
    counts: [2],
    defaultCount: 2,
    poison: 10,
    commanderDamage: 0,
  },
  {
    id: 'archenemy',
    name: 'Archenemy',
    shortName: 'Archenemy',
    meta: '40 vs 20 life · 4–6p',
    rulesNote:
      'One Archenemy starts at 40 life against a team of heroes starting at 20 life each. Life and poison are tracked individually. Scheme cards are not tracked here.',
    life: 20,
    counts: [4, 5, 6],
    defaultCount: 4,
    archenemy: true,
    poison: 10,
    commanderDamage: 0,
  },
  {
    id: 'pauper-commander',
    name: 'Pauper Commander (PDH)',
    shortName: 'PDH',
    meta: '30 life · 2–6p · cmdr 16',
    rulesNote:
      'Everyone starts at 30 life. Being dealt 16 or more combat damage by the same commander loses the game. Partners count separately.',
    life: 30,
    counts: [2, 3, 4, 5, 6],
    defaultCount: 4,
    poison: 10,
    commanderDamage: 16,
    allowsPartners: true,
  },
  {
    id: 'custom',
    name: 'Custom game',
    shortName: 'Custom',
    meta: 'Custom life & table rules',
    rulesNote:
      'Choose your own starting life (1–999) and optionally enable commander damage (1–99) with partner support. Poison always loses at 10.',
    life: 20,
    counts: [2, 3, 4, 5, 6],
    defaultCount: 2,
    poison: 10,
    commanderDamage: 0,
    allowsPartners: true,
    custom: true,
  },
];

export const FORMAT_MAP = Object.fromEntries(
  FORMATS.map((format) => [format.id, format]),
) as Record<FormatId, FormatDef>;

export type PlayerColor = {
  id: string;
  name: string;
  accent: string;
  soft: string;
  glow: string;
  surfaceTop: string;
  surfaceBottom: string;
};

export const COLORS: PlayerColor[] = [
  {
    id: 'azure',
    name: 'Sapphire',
    accent: '#6bb4ff',
    soft: 'rgba(107, 180, 255, 0.16)',
    glow: 'rgba(107, 180, 255, 0.32)',
    surfaceTop: '#162947',
    surfaceBottom: '#0c1322',
  },
  {
    id: 'ember',
    name: 'Crimson',
    accent: '#ff786b',
    soft: 'rgba(255, 120, 107, 0.16)',
    glow: 'rgba(255, 120, 107, 0.32)',
    surfaceTop: '#471e1c',
    surfaceBottom: '#1c0d0e',
  },
  {
    id: 'verdant',
    name: 'Emerald',
    accent: '#5fd492',
    soft: 'rgba(95, 212, 146, 0.15)',
    glow: 'rgba(95, 212, 146, 0.3)',
    surfaceTop: '#163928',
    surfaceBottom: '#0b1812',
  },
  {
    id: 'violet',
    name: 'Amethyst',
    accent: '#bf94ff',
    soft: 'rgba(191, 148, 255, 0.16)',
    glow: 'rgba(191, 148, 255, 0.32)',
    surfaceTop: '#2e1f4a',
    surfaceBottom: '#130e20',
  },
  {
    id: 'gold',
    name: 'Amber',
    accent: '#f0be59',
    soft: 'rgba(240, 190, 89, 0.16)',
    glow: 'rgba(240, 190, 89, 0.3)',
    surfaceTop: '#423116',
    surfaceBottom: '#1a140b',
  },
  {
    id: 'rose',
    name: 'Rose',
    accent: '#ff8ec6',
    soft: 'rgba(255, 142, 198, 0.15)',
    glow: 'rgba(255, 142, 198, 0.3)',
    surfaceTop: '#441d32',
    surfaceBottom: '#1a0c15',
  },
  {
    id: 'ivory',
    name: 'Ivory',
    accent: '#efe0ba',
    soft: 'rgba(239, 224, 186, 0.15)',
    glow: 'rgba(239, 224, 186, 0.28)',
    surfaceTop: '#383024',
    surfaceBottom: '#171410',
  },
  {
    id: 'teal',
    name: 'Teal',
    accent: '#5ad7d2',
    soft: 'rgba(90, 215, 210, 0.15)',
    glow: 'rgba(90, 215, 210, 0.3)',
    surfaceTop: '#15393e',
    surfaceBottom: '#0a181b',
  },
];

export const COLOR_MAP = Object.fromEntries(
  COLORS.map((color) => [color.id, color]),
) as Record<string, PlayerColor>;

export function getColor(id: string | undefined): PlayerColor {
  return (id && COLOR_MAP[id]) || COLORS[0];
}

export function nextColorId(id: string): string {
  const index = COLORS.findIndex((color) => color.id === id);
  return COLORS[(index + 1) % COLORS.length].id;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export type Setup = {
  formatId: FormatId;
  players: number;
  names: string[];
  colors: string[];
  customLife: number;
  customCommander: boolean;
  customCommanderThreshold: number;
};

export type Rules = {
  formatId: FormatId;
  formatName: string;
  players: number;
  teamMode: boolean;
  archenemy: boolean;
  poisonLimit: number;
  commanderDamageLimit: number;
  custom: boolean;
  lifeForSeat: (seat: number) => number;
};

export function getFormat(id: FormatId): FormatDef {
  return FORMAT_MAP[id] || FORMAT_MAP.commander;
}

export function defaultSeatName(def: FormatDef, seat: number): string {
  if (def.archenemy) return seat === 0 ? 'Archenemy' : `Hero ${seat}`;
  return `Player ${seat + 1}`;
}

function isDefaultPattern(name: string): boolean {
  return /^(Player \d+|Hero \d+|Archenemy)$/.test(name);
}

export function defaultNames(def: FormatDef, current: string[] = []): string[] {
  return Array.from({ length: MAX_PLAYERS }, (_, seat) => {
    const existing = current[seat]?.trim();
    if (existing && !isDefaultPattern(existing)) return existing;
    return defaultSeatName(def, seat);
  });
}

export function makeSetup(formatId: FormatId = 'commander'): Setup {
  const def = getFormat(formatId);
  return {
    formatId: def.id,
    players: def.defaultCount,
    names: defaultNames(def),
    colors: COLORS.slice(0, MAX_PLAYERS).map((color) => color.id),
    customLife: 20,
    customCommander: false,
    customCommanderThreshold: 21,
  };
}

export function switchFormat(setup: Setup, formatId: FormatId): Setup {
  const def = getFormat(formatId);
  const players = def.counts.includes(setup.players) ? setup.players : def.defaultCount;
  return {
    ...setup,
    formatId: def.id,
    players,
    names: defaultNames(def, setup.names),
  };
}

export function setPlayerCount(setup: Setup, players: number): Setup {
  const def = getFormat(setup.formatId);
  if (!def.counts.includes(players)) return setup;
  return { ...setup, players };
}

export function resolveRules(setup: Setup): Rules {
  const def = getFormat(setup.formatId);
  const players = def.counts.includes(setup.players) ? setup.players : def.defaultCount;
  const baseLife = typeof def.life === 'function' ? def.life(players) : def.life;

  let lifeForSeat: (seat: number) => number;
  if (def.archenemy) {
    lifeForSeat = (seat) => (seat === 0 ? 40 : 20);
  } else if (def.custom) {
    const customLife = clamp(Math.round(setup.customLife) || 20, 1, 999);
    lifeForSeat = () => customLife;
  } else {
    lifeForSeat = () => baseLife;
  }

  let commanderDamageLimit = def.commanderDamage;
  if (def.custom) {
    commanderDamageLimit = setup.customCommander
      ? clamp(Math.round(setup.customCommanderThreshold) || 21, 1, 99)
      : 0;
  }

  return {
    formatId: def.id,
    formatName: def.name,
    players,
    teamMode: Boolean(def.teamMode),
    archenemy: Boolean(def.archenemy),
    poisonLimit: def.poison,
    commanderDamageLimit,
    custom: Boolean(def.custom),
    lifeForSeat,
  };
}

export function ruleChips(rules: Rules): string[] {
  const chips: string[] = [];
  const firstLife = rules.lifeForSeat(0);
  if (rules.teamMode) {
    chips.push(`${rules.players / 2} teams of 2`);
    chips.push(`${firstLife} shared life`);
  } else if (rules.archenemy) {
    chips.push(`${rules.players} players`);
    chips.push('Archenemy 40');
    chips.push('Heroes 20');
  } else {
    chips.push(`${rules.players} ${rules.players === 1 ? 'player' : 'players'}`);
    chips.push(`${firstLife} life each`);
  }
  chips.push(`Poison ${rules.poisonLimit}`);
  if (rules.commanderDamageLimit > 0) {
    chips.push(
      rules.teamMode
        ? `Cmdr ${rules.commanderDamageLimit} (team)`
        : `Cmdr ${rules.commanderDamageLimit}`,
    );
  }
  return chips;
}

export function rulesSubtitle(game: {
  players: unknown[];
  teamMode: boolean;
  archenemy: boolean;
  poisonLimit: number;
  commanderDamageLimit: number;
}): string {
  const parts: string[] = [];
  if (game.teamMode) parts.push('2 teams of 2');
  else if (game.archenemy) parts.push('Archenemy vs heroes');
  else parts.push(`${game.players.length} players`);
  parts.push(`Poison ${game.poisonLimit}`);
  if (game.commanderDamageLimit > 0) parts.push(`Cmdr ${game.commanderDamageLimit}`);
  return parts.join(' · ');
}

export function sanitizeSetup(raw: unknown): Setup {
  const base = makeSetup('commander');
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  const formatId: FormatId =
    typeof r.formatId === 'string' && r.formatId in FORMAT_MAP
      ? (r.formatId as FormatId)
      : 'commander';
  const def = getFormat(formatId);

  const rawNames = Array.isArray(r.names)
    ? r.names.map((name) => (typeof name === 'string' ? name.slice(0, 20) : ''))
    : [];
  const rawColors = Array.isArray(r.colors) ? r.colors : [];
  const colors = Array.from({ length: MAX_PLAYERS }, (_, i) => {
    const color = rawColors[i];
    return typeof color === 'string' && color in COLOR_MAP ? color : COLORS[i % COLORS.length].id;
  });
  const players =
    typeof r.players === 'number' && def.counts.includes(r.players) ? r.players : def.defaultCount;

  return {
    formatId,
    players,
    names: defaultNames(def, rawNames),
    colors,
    customLife:
      typeof r.customLife === 'number' && Number.isFinite(r.customLife)
        ? clamp(Math.round(r.customLife), 1, 999)
        : 20,
    customCommander: typeof r.customCommander === 'boolean' ? r.customCommander : false,
    customCommanderThreshold:
      typeof r.customCommanderThreshold === 'number' && Number.isFinite(r.customCommanderThreshold)
        ? clamp(Math.round(r.customCommanderThreshold), 1, 99)
        : 21,
  };
}
