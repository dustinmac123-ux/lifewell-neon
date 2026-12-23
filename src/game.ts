import {
  clamp,
  COLOR_MAP,
  COLORS,
  defaultSeatName,
  FORMAT_MAP,
  getFormat,
  resolveRules,
  type FormatId,
  type Setup,
} from './formats';

export type ExtraField = 'energy' | 'experience' | 'rad';

export type DayNightState = 'day' | 'night' | null;

export function nextDayNight(current: DayNightState): DayNightState {
  if (current === null) return 'day';
  if (current === 'day') return 'night';
  return null;
}

export type JewelColor = 'ruby' | 'sapphire' | 'emerald' | 'amethyst' | 'topaz' | 'diamond';

export const JEWEL_COLORS: { id: JewelColor; name: string; fill: string; highlight: string; glow: string }[] = [
  { id: 'topaz', name: 'Topaz', fill: '#f5b83d', highlight: '#fff2b8', glow: 'rgba(245, 184, 61, 0.5)' },
  { id: 'ruby', name: 'Ruby', fill: '#ff4d6d', highlight: '#ffc2ce', glow: 'rgba(255, 77, 109, 0.5)' },
  { id: 'sapphire', name: 'Sapphire', fill: '#4da6ff', highlight: '#c7e3ff', glow: 'rgba(77, 166, 255, 0.5)' },
  { id: 'emerald', name: 'Emerald', fill: '#3ee885', highlight: '#c4ffdc', glow: 'rgba(62, 232, 133, 0.5)' },
  { id: 'amethyst', name: 'Amethyst', fill: '#c77dff', highlight: '#ecd1ff', glow: 'rgba(199, 125, 255, 0.5)' },
  { id: 'diamond', name: 'Diamond', fill: '#dceeff', highlight: '#ffffff', glow: 'rgba(220, 238, 255, 0.55)' },
];

export const JEWEL_COLOR_MAP = Object.fromEntries(
  JEWEL_COLORS.map((j) => [j.id, j]),
) as Record<JewelColor, (typeof JEWEL_COLORS)[number]>;

export function nextJewelColor(id: JewelColor): JewelColor {
  const index = JEWEL_COLORS.findIndex((j) => j.id === id);
  return JEWEL_COLORS[(index + 1) % JEWEL_COLORS.length].id;
}

export const MAX_CUSTOM_TOKENS = 8;
export const MAX_LOG_ENTRIES = 60;
export const LOG_SETTLE_MS = 3000;

export type LogKind =
  | 'life-gain'
  | 'life-loss'
  | 'poison'
  | 'commander'
  | 'token'
  | 'extra'
  | 'partner'
  | 'designation'
  | 'roll';

export type GameLogEntry = {
  id: string;
  at: string;
  kind: LogKind;
  actor: string;
  color: string;
  text: string;
  total?: number;
};

export type CustomToken = {
  id: string;
  name: string;
  color: JewelColor;
  count: number;
};

export type UnitTokenView = CustomToken & {
  playerIndex: number;
  ownerName: string;
};

export type Target = {
  kind: 'player' | 'team';
  index: number;
};

export type PlayerState = {
  id: string;
  name: string;
  color: string;
  life: number;
  poison: number;
  energy: number;
  experience: number;
  rad: number;
  citysBlessing: boolean;
  commanders: string[];
  commanderDamage: Record<string, number>;
  customTokens: CustomToken[];
};

export type TeamState = {
  id: string;
  name: string;
  playerIds: string[];
  life: number;
  poison: number;
  commanderDamage: Record<string, number>;
};

export type Game = {
  id: string;
  formatId: FormatId;
  formatName: string;
  teamMode: boolean;
  archenemy: boolean;
  startedAt: string;
  updatedAt: string;
  poisonLimit: number;
  commanderDamageLimit: number;
  startingLifeBySeat: number[];
  players: PlayerState[];
  teams: TeamState[];
  monarchUnitId: string | null;
  initiativeUnitId: string | null;
  dayNight: DayNightState;
  log: GameLogEntry[];
};

export type CommanderRef = {
  id: string;
  ownerId: string;
  ownerIndex: number;
  ownerName: string;
  slot: number;
  label: 'Commander' | 'Partner';
  hasPartner: boolean;
};

export type ExtraSummary = {
  field: ExtraField;
  value: number;
};

export type UnitView = {
  key: string;
  kind: 'player' | 'team';
  index: number;
  id: string;
  name: string;
  displayName: string;
  color: string;
  secondaryColor?: string;
  life: number;
  poison: number;
  incoming: Record<string, number>;
  maxIncoming: number;
  sources: CommanderRef[];
  activeExtras: ExtraSummary[];
  customTokens: UnitTokenView[];
  isMonarch: boolean;
  hasInitiative: boolean;
  hasCitysBlessing: boolean;
  teamName?: string;
  memberIndexes?: number[];
  isArchenemy: boolean;
  reasons: string[];
  out: boolean;
};

export type GameAction =
  | { type: 'life'; target: Target; delta: number }
  | { type: 'poison'; target: Target; delta: number }
  | { type: 'commander'; target: Target; commanderId: string; delta: number }
  | { type: 'addPartner'; ownerId: string }
  | { type: 'extra'; playerIndex: number; field: ExtraField; delta: number }
  | { type: 'addCustomToken'; playerIndex: number; name: string; color: JewelColor }
  | { type: 'customToken'; playerIndex: number; tokenId: string; delta: number }
  | { type: 'renameCustomToken'; playerIndex: number; tokenId: string; name: string }
  | { type: 'recolorCustomToken'; playerIndex: number; tokenId: string; color: JewelColor }
  | { type: 'removeCustomToken'; playerIndex: number; tokenId: string }
  | { type: 'setMonarch'; unitId: string | null }
  | { type: 'setInitiative'; unitId: string | null }
  | { type: 'setDayNight'; value: DayNightState }
  | { type: 'citysBlessing'; playerIndex: number; value?: boolean };

export type ActionResult = {
  game: Game;
  label: string;
  changed: boolean;
};

export type Outcome = {
  kind: 'win' | 'draw';
  value: string;
  label: string;
};

export const LIFE_MIN = -999;
export const LIFE_MAX = 9999;
export const COUNTER_MAX = 99;

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `g-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createGame(setup: Setup, now: Date = new Date()): Game {
  const def = getFormat(setup.formatId);
  const rules = resolveRules(setup);
  const count = rules.players;
  const ids = Array.from({ length: count }, (_, i) => `p${i + 1}`);

  const players: PlayerState[] = ids.map((id, i) => {
    const name = setup.names[i]?.trim() || defaultSeatName(def, i);
    const color =
      setup.colors[i] && COLOR_MAP[setup.colors[i]] ? setup.colors[i] : COLORS[i % COLORS.length].id;
    return {
      id,
      name,
      color,
      life: rules.teamMode ? 0 : rules.lifeForSeat(i),
      poison: 0,
      energy: 0,
      experience: 0,
      rad: 0,
      citysBlessing: false,
      commanders: [`${id}c1`],
      commanderDamage: {},
      customTokens: [],
    };
  });

  const teams: TeamState[] = rules.teamMode
    ? [
        {
          id: 'team-a',
          name: 'Team 1',
          playerIds: [ids[0], ids[1]],
          life: rules.lifeForSeat(0),
          poison: 0,
          commanderDamage: {},
        },
        {
          id: 'team-b',
          name: 'Team 2',
          playerIds: [ids[2], ids[3]],
          life: rules.lifeForSeat(2),
          poison: 0,
          commanderDamage: {},
        },
      ]
    : [];

  const stamp = now.toISOString();
  const game: Game = {
    id: makeId(),
    formatId: def.id,
    formatName: def.name,
    teamMode: rules.teamMode,
    archenemy: rules.archenemy,
    startedAt: stamp,
    updatedAt: stamp,
    poisonLimit: rules.poisonLimit,
    commanderDamageLimit: rules.commanderDamageLimit,
    startingLifeBySeat: players.map((_, seat) => rules.lifeForSeat(seat)),
    players,
    teams,
    monarchUnitId: null,
    initiativeUnitId: null,
    dayNight: null,
    log: [],
  };

  initCommanderDamage(game);
  return game;
}

export function restartGame(current: Game, now: Date = new Date()): Game {
  const stamp = now.toISOString();
  const players: PlayerState[] = current.players.map((player, index) => ({
    id: player.id,
    name: player.name,
    color: player.color,
    life: current.teamMode ? 0 : (current.startingLifeBySeat[index] ?? 20),
    poison: 0,
    energy: 0,
    experience: 0,
    rad: 0,
    citysBlessing: false,
    commanders: [`${player.id}c1`],
    commanderDamage: {},
    customTokens: [],
  }));

  const teams: TeamState[] = current.teamMode
    ? current.teams.map((team, index) => ({
        id: team.id,
        name: team.name,
        playerIds: [...team.playerIds],
        life: current.startingLifeBySeat[index * 2] ?? current.startingLifeBySeat[0] ?? 30,
        poison: 0,
        commanderDamage: {},
      }))
    : [];

  const next: Game = {
    id: makeId(),
    formatId: current.formatId,
    formatName: current.formatName,
    teamMode: current.teamMode,
    archenemy: current.archenemy,
    startedAt: stamp,
    updatedAt: stamp,
    poisonLimit: current.poisonLimit,
    commanderDamageLimit: current.commanderDamageLimit,
    startingLifeBySeat: [...current.startingLifeBySeat],
    players,
    teams,
    monarchUnitId: null,
    initiativeUnitId: null,
    dayNight: null,
    log: [],
  };

  initCommanderDamage(next);
  return next;
}

function initCommanderDamage(game: Game): void {
  const refs = getCommanderRefs(game);
  if (game.teamMode) {
    for (const team of game.teams) {
      team.commanderDamage = {};
      for (const ref of refs) {
        if (!team.playerIds.includes(ref.ownerId)) team.commanderDamage[ref.id] = 0;
      }
    }
    return;
  }
  for (const player of game.players) {
    player.commanderDamage = {};
    for (const ref of refs) {
      if (ref.ownerId !== player.id) player.commanderDamage[ref.id] = 0;
    }
  }
}

export function getCommanderRefs(game: Game): CommanderRef[] {
  return game.players.flatMap((player, ownerIndex) =>
    player.commanders.map((commanderId, slot) => ({
      id: commanderId,
      ownerId: player.id,
      ownerIndex,
      ownerName: player.name,
      slot,
      label: slot === 0 ? ('Commander' as const) : ('Partner' as const),
      hasPartner: player.commanders.length > 1,
    })),
  );
}

function incomingFor(
  damage: Record<string, number>,
  sources: CommanderRef[],
): { incoming: Record<string, number>; maxIncoming: number } {
  const incoming: Record<string, number> = {};
  let maxIncoming = 0;
  for (const source of sources) {
    const value = damage[source.id] ?? 0;
    incoming[source.id] = value;
    if (value > maxIncoming) maxIncoming = value;
  }
  return { incoming, maxIncoming };
}

function lossReasons(game: Game, life: number, poison: number, maxCommander: number): string[] {
  const reasons: string[] = [];
  if (life <= 0) reasons.push(`${life} life`);
  if (poison >= game.poisonLimit) reasons.push(`${poison} poison`);
  if (game.commanderDamageLimit > 0 && maxCommander >= game.commanderDamageLimit) {
    reasons.push(`${maxCommander} commander damage`);
  }
  return reasons;
}

function summarizeExtras(players: PlayerState[]): ExtraSummary[] {
  const fields: ExtraField[] = ['energy', 'experience', 'rad'];
  const summary: ExtraSummary[] = [];
  for (const field of fields) {
    const total = players.reduce((sum, p) => sum + (p[field] ?? 0), 0);
    if (total > 0) summary.push({ field, value: total });
  }
  return summary;
}

export function getUnitViews(game: Game): UnitView[] {
  const refs = getCommanderRefs(game);

  if (game.teamMode) {
    return game.teams.map((team, index) => {
      const members = team.playerIds
        .map((id) => game.players.find((player) => player.id === id))
        .filter((player): player is PlayerState => Boolean(player));
      const sources = refs.filter((ref) => !team.playerIds.includes(ref.ownerId));
      const { incoming, maxIncoming } = incomingFor(team.commanderDamage, sources);
      const reasons = lossReasons(game, team.life, team.poison, maxIncoming);
      return {
        key: `team:${team.id}`,
        kind: 'team',
        index,
        id: team.id,
        name: team.name,
        displayName:
          members.length > 0 ? members.map((member) => member.name).join(' & ') : team.name,
        color: members[0]?.color ?? COLORS[0].id,
        secondaryColor: members[1]?.color,
        life: team.life,
        poison: team.poison,
        incoming,
        maxIncoming,
        sources,
        activeExtras: summarizeExtras(members),
        customTokens: members.flatMap((member) => {
          const memberIdx = game.players.findIndex((p) => p.id === member.id);
          return (member.customTokens ?? []).map((token) => ({
            ...token,
            playerIndex: memberIdx,
            ownerName: member.name,
          }));
        }),
        isMonarch: game.monarchUnitId === team.id,
        hasInitiative: game.initiativeUnitId === team.id,
        hasCitysBlessing: members.some((member) => Boolean(member.citysBlessing)),
        teamName: team.name,
        memberIndexes: team.playerIds
          .map((id) => game.players.findIndex((player) => player.id === id))
          .filter((memberIndex) => memberIndex >= 0),
        isArchenemy: false,
        reasons,
        out: reasons.length > 0,
      };
    });
  }

  return game.players.map((player, index) => {
    const sources = refs.filter((ref) => ref.ownerId !== player.id);
    const { incoming, maxIncoming } = incomingFor(player.commanderDamage, sources);
    const reasons = lossReasons(game, player.life, player.poison, maxIncoming);
    return {
      key: `player:${player.id}`,
      kind: 'player',
      index,
      id: player.id,
      name: player.name,
      displayName: player.name,
      color: player.color,
      life: player.life,
      poison: player.poison,
      incoming,
      maxIncoming,
      sources,
      activeExtras: summarizeExtras([player]),
      customTokens: (player.customTokens ?? []).map((token) => ({
        ...token,
        playerIndex: index,
        ownerName: player.name,
      })),
      isMonarch: game.monarchUnitId === player.id,
      hasInitiative: game.initiativeUnitId === player.id,
      hasCitysBlessing: Boolean(player.citysBlessing),
      isArchenemy: game.archenemy && index === 0,
      reasons,
      out: reasons.length > 0,
    };
  });
}

function findView(game: Game, target: Target): UnitView | undefined {
  return getUnitViews(game).find(
    (unit) => unit.kind === target.kind && unit.index === target.index,
  );
}

function stateUnit(game: Game, target: Target): PlayerState | TeamState | undefined {
  if (target.kind === 'team') return game.teams[target.index];
  return game.players[target.index];
}

function signed(value: number): string {
  return value > 0 ? `+${value}` : `−${Math.abs(value)}`;
}

function sourceName(source: CommanderRef): string {
  if (!source.hasPartner) return source.ownerName;
  return `${source.ownerName} (${source.slot === 0 ? 'first commander' : 'partner'})`;
}

const COUNTER_LABELS: Record<ExtraField, string> = {
  energy: 'energy',
  experience: 'experience',
  rad: 'rad',
};

function unchanged(game: Game): ActionResult {
  return { game, label: '', changed: false };
}

function pushLogMutating(game: Game, entry: Omit<GameLogEntry, 'id' | 'at'>, stamp: string): void {
  if (!Array.isArray(game.log)) game.log = [];
  game.log.unshift({
    id: makeId(),
    at: stamp,
    ...entry,
  });
  if (game.log.length > MAX_LOG_ENTRIES) {
    game.log.length = MAX_LOG_ENTRIES;
  }
}

export function appendLogEntry(
  game: Game,
  entry: Omit<GameLogEntry, 'id' | 'at'>,
  now: Date = new Date(),
): Game {
  const next = structuredClone(game);
  pushLogMutating(next, entry, now.toISOString());
  return next;
}

export function applyAction(game: Game, action: GameAction): ActionResult {
  const next = structuredClone(game);

  if (action.type === 'life' || action.type === 'poison' || action.type === 'commander') {
    const view = findView(game, action.target);
    const state = stateUnit(next, action.target);
    if (!view || !state) return unchanged(game);

    if (action.type === 'life') {
      const before = state.life;
      const after = clamp(before + action.delta, LIFE_MIN, LIFE_MAX);
      const actual = after - before;
      if (actual === 0) return unchanged(game);
      state.life = after;
      next.updatedAt = new Date().toISOString();
      return {
        game: next,
        changed: true,
        label: `${view.displayName} ${signed(actual)} life`,
      };
    }

    if (action.type === 'poison') {
      const before = state.poison;
      const after = clamp(before + action.delta, 0, COUNTER_MAX);
      const actual = after - before;
      if (actual === 0) return unchanged(game);
      state.poison = after;
      next.updatedAt = new Date().toISOString();
      return {
        game: next,
        changed: true,
        label: `${view.displayName} poison ${signed(actual)}`,
      };
    }

    const source = view.sources.find((ref) => ref.id === action.commanderId);
    if (!source) return unchanged(game);
    const before = state.commanderDamage[source.id] ?? 0;
    const after = clamp(before + action.delta, 0, COUNTER_MAX);
    const actual = after - before;
    if (actual === 0) return unchanged(game);
    state.commanderDamage[source.id] = after;
    next.updatedAt = new Date().toISOString();
    return {
      game: next,
      changed: true,
      label: `${view.displayName} ${signed(actual)} commander damage from ${sourceName(source)}`,
    };
  }

  if (action.type === 'addPartner') {
    if (next.commanderDamageLimit <= 0 || !FORMAT_MAP[next.formatId]?.allowsPartners) {
      return unchanged(game);
    }
    const owner = next.players.find((player) => player.id === action.ownerId);
    if (!owner || owner.commanders.length !== 1) return unchanged(game);
    const partnerId = `${owner.id}c2`;
    owner.commanders.push(partnerId);
    if (next.teamMode) {
      for (const team of next.teams) {
        if (!team.playerIds.includes(owner.id)) team.commanderDamage[partnerId] = 0;
      }
    } else {
      for (const player of next.players) {
        if (player.id !== owner.id) player.commanderDamage[partnerId] = 0;
      }
    }
    next.updatedAt = new Date().toISOString();
    return { game: next, label: `Added partner track for ${owner.name}`, changed: true };
  }

  if (action.type === 'extra') {
    const player = next.players[action.playerIndex];
    if (!player) return unchanged(game);
    const before = player[action.field];
    const after = clamp(before + action.delta, 0, COUNTER_MAX);
    const actual = after - before;
    if (actual === 0) return unchanged(game);
    player[action.field] = after;
    next.updatedAt = new Date().toISOString();
    return {
      game: next,
      changed: true,
      label: `${player.name} ${COUNTER_LABELS[action.field]} ${signed(actual)}`,
    };
  }

  if (action.type === 'addCustomToken') {
    const player = next.players[action.playerIndex];
    if (!player) return unchanged(game);
    if (!Array.isArray(player.customTokens)) player.customTokens = [];
    if (player.customTokens.length >= MAX_CUSTOM_TOKENS) return unchanged(game);
    const trimmed = action.name.trim().slice(0, 18);
    if (!trimmed) return unchanged(game);
    const color: JewelColor = action.color in JEWEL_COLOR_MAP ? action.color : 'topaz';
    const token: CustomToken = {
      id: makeId(),
      name: trimmed,
      color,
      count: 1,
    };
    player.customTokens.push(token);
    next.updatedAt = new Date().toISOString();
    return {
      game: next,
      changed: true,
      label: `${player.name} added ${trimmed}`,
    };
  }

  if (action.type === 'customToken') {
    const player = next.players[action.playerIndex];
    if (!player || !Array.isArray(player.customTokens)) return unchanged(game);
    const token = player.customTokens.find((t) => t.id === action.tokenId);
    if (!token) return unchanged(game);
    const before = token.count;
    const after = clamp(before + action.delta, 0, COUNTER_MAX);
    const actual = after - before;
    if (actual === 0) return unchanged(game);
    token.count = after;
    next.updatedAt = new Date().toISOString();
    return {
      game: next,
      changed: true,
      label: `${player.name} ${token.name} ${signed(actual)}`,
    };
  }

  if (action.type === 'renameCustomToken') {
    const player = next.players[action.playerIndex];
    if (!player || !Array.isArray(player.customTokens)) return unchanged(game);
    const token = player.customTokens.find((t) => t.id === action.tokenId);
    if (!token) return unchanged(game);
    const trimmed = action.name.trim().slice(0, 18);
    if (!trimmed || trimmed === token.name) return unchanged(game);
    const prev = token.name;
    token.name = trimmed;
    next.updatedAt = new Date().toISOString();
    return {
      game: next,
      changed: true,
      label: `${player.name} renamed ${prev} to ${trimmed}`,
    };
  }

  if (action.type === 'recolorCustomToken') {
    const player = next.players[action.playerIndex];
    if (!player || !Array.isArray(player.customTokens)) return unchanged(game);
    const token = player.customTokens.find((t) => t.id === action.tokenId);
    if (!token || !(action.color in JEWEL_COLOR_MAP) || token.color === action.color) {
      return unchanged(game);
    }
    token.color = action.color;
    next.updatedAt = new Date().toISOString();
    return {
      game: next,
      changed: true,
      label: `${player.name} ${token.name} jewel changed`,
    };
  }

  if (action.type === 'removeCustomToken') {
    const player = next.players[action.playerIndex];
    if (!player || !Array.isArray(player.customTokens)) return unchanged(game);
    const idx = player.customTokens.findIndex((t) => t.id === action.tokenId);
    if (idx < 0) return unchanged(game);
    const [removed] = player.customTokens.splice(idx, 1);
    next.updatedAt = new Date().toISOString();
    return {
      game: next,
      changed: true,
      label: `${player.name} removed ${removed.name}`,
    };
  }

  if (action.type === 'setMonarch') {
    const views = getUnitViews(game);
    const prevId = game.monarchUnitId ?? null;
    if (action.unitId === prevId) return unchanged(game);

    const prevUnit = prevId ? views.find((u) => u.id === prevId) ?? null : null;
    const stamp = new Date().toISOString();

    if (action.unitId === null) {
      next.monarchUnitId = null;
      next.updatedAt = stamp;
      pushLogMutating(
        next,
        {
          kind: 'designation',
          actor: prevUnit?.displayName ?? 'Table',
          color: prevUnit?.color ?? 'gold',
          text: 'No longer the Monarch',
        },
        stamp,
      );
      return {
        game: next,
        changed: true,
        label: prevUnit ? `${prevUnit.displayName} lost the Monarch` : 'Cleared Monarch',
      };
    }

    const targetUnit = views.find((u) => u.id === action.unitId);
    if (!targetUnit) return unchanged(game);

    next.monarchUnitId = targetUnit.id;
    next.updatedAt = stamp;
    const text = prevUnit
      ? `Took the Monarch from ${prevUnit.displayName}`
      : 'Became the Monarch';
    pushLogMutating(
      next,
      {
        kind: 'designation',
        actor: targetUnit.displayName,
        color: targetUnit.color,
        text,
      },
      stamp,
    );
    return {
      game: next,
      changed: true,
      label: prevUnit
        ? `${targetUnit.displayName} took the Monarch from ${prevUnit.displayName}`
        : `${targetUnit.displayName} became the Monarch`,
    };
  }

  if (action.type === 'setInitiative') {
    const views = getUnitViews(game);
    const prevId = game.initiativeUnitId ?? null;
    if (action.unitId === prevId) return unchanged(game);

    const prevUnit = prevId ? views.find((u) => u.id === prevId) ?? null : null;
    const stamp = new Date().toISOString();

    if (action.unitId === null) {
      next.initiativeUnitId = null;
      next.updatedAt = stamp;
      pushLogMutating(
        next,
        {
          kind: 'designation',
          actor: prevUnit?.displayName ?? 'Table',
          color: prevUnit?.color ?? 'azure',
          text: 'No longer has the Initiative',
        },
        stamp,
      );
      return {
        game: next,
        changed: true,
        label: prevUnit ? `${prevUnit.displayName} lost the Initiative` : 'Cleared Initiative',
      };
    }

    const targetUnit = views.find((u) => u.id === action.unitId);
    if (!targetUnit) return unchanged(game);

    next.initiativeUnitId = targetUnit.id;
    next.updatedAt = stamp;
    const text = prevUnit
      ? `Took the Initiative from ${prevUnit.displayName}`
      : 'Took the Initiative';
    pushLogMutating(
      next,
      {
        kind: 'designation',
        actor: targetUnit.displayName,
        color: targetUnit.color,
        text,
      },
      stamp,
    );
    return {
      game: next,
      changed: true,
      label: prevUnit
        ? `${targetUnit.displayName} took the Initiative from ${prevUnit.displayName}`
        : `${targetUnit.displayName} took the Initiative`,
    };
  }

  if (action.type === 'setDayNight') {
    const nextValue = action.value === 'day' || action.value === 'night' ? action.value : null;
    const prevValue = game.dayNight ?? null;
    if (nextValue === prevValue) return unchanged(game);

    const stamp = new Date().toISOString();
    next.dayNight = nextValue;
    next.updatedAt = stamp;

    const label =
      nextValue === 'day'
        ? 'It became Day'
        : nextValue === 'night'
          ? 'It became Night'
          : 'Cleared Day / Night';
    const color = nextValue === 'day' ? 'gold' : nextValue === 'night' ? 'violet' : 'ivory';

    pushLogMutating(
      next,
      {
        kind: 'designation',
        actor: 'Table',
        color,
        text: label,
      },
      stamp,
    );
    return {
      game: next,
      changed: true,
      label,
    };
  }

  if (action.type === 'citysBlessing') {
    const player = next.players[action.playerIndex];
    if (!player) return unchanged(game);
    const before = Boolean(player.citysBlessing);
    const after = action.value !== undefined ? Boolean(action.value) : !before;
    if (after === before) return unchanged(game);

    const stamp = new Date().toISOString();
    player.citysBlessing = after;
    next.updatedAt = stamp;
    const text = after ? "Gained the City's Blessing" : "Lost the City's Blessing";
    pushLogMutating(
      next,
      {
        kind: 'designation',
        actor: player.name,
        color: player.color,
        text,
      },
      stamp,
    );
    return {
      game: next,
      changed: true,
      label: `${player.name} ${after ? "gained the City's Blessing" : "lost the City's Blessing"}`,
    };
  }

  return unchanged(game);
}

function winnerText(unit: UnitView): string {
  return unit.kind === 'team' ? `${unit.displayName} win` : `${unit.displayName} wins`;
}

export function getAutomaticOutcome(game: Game): Outcome | null {
  const units = getUnitViews(game);
  const alive = units.filter((unit) => !unit.out);

  if (game.archenemy) {
    const boss = units[0];
    if (!boss) return null;
    const heroes = units.slice(1);
    const heroesAlive = heroes.some((hero) => !hero.out);
    if (boss.out && heroesAlive) return { kind: 'win', value: 'heroes', label: 'The heroes win' };
    if (!boss.out && !heroesAlive) {
      return { kind: 'win', value: boss.key, label: winnerText(boss) };
    }
    if (boss.out && !heroesAlive) return { kind: 'draw', value: 'draw', label: 'Draw' };
    return null;
  }

  if (alive.length === 1) {
    return { kind: 'win', value: alive[0].key, label: winnerText(alive[0]) };
  }
  if (alive.length === 0) return { kind: 'draw', value: 'draw', label: 'Draw' };
  return null;
}
