import { describe, expect, it } from 'vitest';
import {
  FORMATS,
  makeSetup,
  resolveRules,
  sanitizeSetup,
  setPlayerCount,
  switchFormat,
  type FormatId,
  type Setup,
} from './formats';
import {
  appendLogEntry,
  applyAction,
  COUNTER_MAX,
  createGame,
  getAutomaticOutcome,
  getCommanderRefs,
  getUnitViews,
  LIFE_MAX,
  LIFE_MIN,
  MAX_LOG_ENTRIES,
  restartGame,
  type Game,
} from './game';
import { parseStore, sanitizeGame, UNDO_LIMIT } from './storage';

function setupFor(formatId: FormatId, players?: number, extra: Partial<Setup> = {}): Setup {
  let setup = switchFormat(makeSetup(formatId), formatId);
  if (players !== undefined) setup = setPlayerCount(setup, players);
  return { ...setup, ...extra };
}

function gameFor(formatId: FormatId, players?: number, extra: Partial<Setup> = {}): Game {
  const now = new Date('2026-12-21T12:00:00.000Z');
  return createGame(setupFor(formatId, players, extra), now);
}

function unit(game: Game, kind: 'player' | 'team', index: number) {
  const found = getUnitViews(game).find((view) => view.kind === kind && view.index === index);
  if (!found) throw new Error(`Unit ${kind}:${index} not found`);
  return found;
}

describe('format presets', () => {
  it('exposes all 11 official & custom presets', () => {
    expect(FORMATS).toHaveLength(11);
  });

  it('uses 40 life and 21 commander damage for Commander', () => {
    const game = gameFor('commander');
    expect(game.players).toHaveLength(4);
    expect(game.players.map((p) => p.life)).toEqual([40, 40, 40, 40]);
    expect(game.commanderDamageLimit).toBe(21);
    expect(game.poisonLimit).toBe(10);
  });

  it('keeps Constructed & Limited strictly 1v1', () => {
    const game = gameFor('constructed');
    expect(game.players.map((p) => p.life)).toEqual([20, 20]);
    expect(setPlayerCount(makeSetup('constructed'), 4).players).toBe(2);
  });

  it('uses 25 life for 2p Brawl and 30 for 3+ Brawl with no commander damage', () => {
    const duel = gameFor('brawl', 2);
    expect(duel.players.map((p) => p.life)).toEqual([25, 25]);
    expect(duel.commanderDamageLimit).toBe(0);
    const pod = gameFor('brawl', 4);
    expect(pod.players.map((p) => p.life)).toEqual([30, 30, 30, 30]);
    expect(pod.commanderDamageLimit).toBe(0);
  });

  it('shares 30 life and 15 poison in Two-Headed Giant', () => {
    const game = gameFor('twohg');
    expect(game.players).toHaveLength(4);
    expect(game.teams.map((t) => t.life)).toEqual([30, 30]);
    expect(game.poisonLimit).toBe(15);
    expect(game.commanderDamageLimit).toBe(0);
    expect(game.players[0].life).toBe(0);
  });

  it('uses 60 shared life and team commander damage for 2HG Commander', () => {
    const game = gameFor('twohg-commander');
    expect(game.teams.map((t) => t.life)).toEqual([60, 60]);
    expect(game.poisonLimit).toBe(15);
    expect(game.commanderDamageLimit).toBe(21);
  });

  it('disables commander damage for Oathbreaker, Duel Commander, and Canadian Highlander', () => {
    for (const formatId of ['oathbreaker', 'duel-commander', 'canadian-highlander'] as const) {
      const game = gameFor(formatId);
      expect(game.commanderDamageLimit).toBe(0);
      expect(game.players.every((p) => p.life === 20)).toBe(true);
    }
    expect(gameFor('oathbreaker').players).toHaveLength(4);
    expect(gameFor('duel-commander').players).toHaveLength(2);
    expect(gameFor('canadian-highlander').players).toHaveLength(2);
  });

  it('gives Archenemy 40 life and heroes 20 life with proper seat names', () => {
    const game = gameFor('archenemy');
    expect(game.players.map((p) => p.life)).toEqual([40, 20, 20, 20]);
    expect(game.players.map((p) => p.name)).toEqual([
      'Archenemy',
      'Hero 1',
      'Hero 2',
      'Hero 3',
    ]);
  });

  it('preserves custom player names when switching formats', () => {
    let setup = makeSetup('commander');
    setup = { ...setup, names: ['Jace', 'Chandra', 'Player 3', 'Player 4', 'Player 5', 'Player 6'] };
    const switched = switchFormat(setup, 'archenemy');
    expect(switched.names.slice(0, 4)).toEqual(['Jace', 'Chandra', 'Hero 2', 'Hero 3']);
  });

  it('uses 30 life and 16 commander damage for Pauper Commander', () => {
    const game = gameFor('pauper-commander');
    expect(game.players.every((p) => p.life === 30)).toBe(true);
    expect(game.commanderDamageLimit).toBe(16);
  });

  it('applies custom life, commander damage, and partner tracks', () => {
    let game = gameFor('custom', 3, {
      customLife: 33,
      customCommander: true,
      customCommanderThreshold: 18,
    });
    expect(game.players.map((p) => p.life)).toEqual([33, 33, 33]);
    expect(game.commanderDamageLimit).toBe(18);
    expect(getCommanderRefs(game).filter((ref) => ref.ownerId === 'p1')).toHaveLength(1);
    game = applyAction(game, { type: 'addPartner', ownerId: 'p1' }).game;
    expect(getCommanderRefs(game).filter((ref) => ref.ownerId === 'p1')).toHaveLength(2);
  });

  it('clamps custom values safely', () => {
    const rules = resolveRules({
      ...makeSetup('custom'),
      customLife: 0,
      customCommander: true,
      customCommanderThreshold: 0,
    });
    expect(rules.lifeForSeat(0)).toBe(20);
    expect(rules.commanderDamageLimit).toBe(21);
  });
});

describe('life and poison actions', () => {
  it('adds and subtracts life immutably with clear labels', () => {
    const original = gameFor('commander');
    const up = applyAction(original, { type: 'life', target: { kind: 'player', index: 1 }, delta: 5 });
    expect(up.changed).toBe(true);
    expect(original.players[1].life).toBe(40);
    expect(up.game.players[1].life).toBe(45);
    expect(up.label).toBe('Player 2 +5 life');

    const down = applyAction(up.game, {
      type: 'life',
      target: { kind: 'player', index: 1 },
      delta: -5,
    });
    expect(down.game.players[1].life).toBe(40);
    expect(down.label).toBe('Player 2 −5 life');
  });

  it('enforces life bounds LIFE_MIN..LIFE_MAX', () => {
    let game = gameFor('constructed');
    game = applyAction(game, { type: 'life', target: { kind: 'player', index: 0 }, delta: 20000 }).game;
    expect(game.players[0].life).toBe(LIFE_MAX);
    expect(
      applyAction(game, { type: 'life', target: { kind: 'player', index: 0 }, delta: 1 }).changed,
    ).toBe(false);

    game = applyAction(game, { type: 'life', target: { kind: 'player', index: 0 }, delta: -20000 }).game;
    expect(game.players[0].life).toBe(LIFE_MIN);
    expect(
      applyAction(game, { type: 'life', target: { kind: 'player', index: 0 }, delta: -1 }).changed,
    ).toBe(false);
  });

  it('allows life below zero while marking the seat out', () => {
    let game = gameFor('constructed', 2);
    game = applyAction(game, { type: 'life', target: { kind: 'player', index: 0 }, delta: -20 }).game;
    expect(game.players[0].life).toBe(0);
    const view = unit(game, 'player', 0);
    expect(view.out).toBe(true);
    expect(view.reasons).toEqual(['0 life']);
    const more = applyAction(game, {
      type: 'life',
      target: { kind: 'player', index: 0 },
      delta: -3,
    });
    expect(more.game.players[0].life).toBe(-3);
  });

  it('tracks poison 0..99 and ignores decrement at zero', () => {
    let game = gameFor('constructed', 2);
    expect(
      applyAction(game, { type: 'poison', target: { kind: 'player', index: 0 }, delta: -1 }).changed,
    ).toBe(false);
    for (let i = 0; i < 10; i += 1) {
      game = applyAction(game, { type: 'poison', target: { kind: 'player', index: 0 }, delta: 1 }).game;
    }
    const view = unit(game, 'player', 0);
    expect(view.poison).toBe(10);
    expect(view.out).toBe(true);
    expect(view.reasons).toContain('10 poison');
    expect(game.players[1].poison).toBe(0);

    game = applyAction(game, { type: 'poison', target: { kind: 'player', index: 0 }, delta: 200 }).game;
    expect(game.players[0].poison).toBe(COUNTER_MAX);
  });
});

describe('commander damage and partners', () => {
  it('tracks each opponent commander separately and loses at 21', () => {
    let game = gameFor('commander');
    const refs = getCommanderRefs(game);
    const p1Cmdr = refs.find((r) => r.ownerId === 'p1')!;
    const p2Cmdr = refs.find((r) => r.ownerId === 'p2')!;

    game = applyAction(game, {
      type: 'commander',
      target: { kind: 'player', index: 1 },
      commanderId: p1Cmdr.id,
      delta: 12,
    }).game;
    // Own commander cannot damage self
    const selfHit = applyAction(game, {
      type: 'commander',
      target: { kind: 'player', index: 1 },
      commanderId: p2Cmdr.id,
      delta: 30,
    });
    expect(selfHit.changed).toBe(false);

    for (let i = 0; i < 9; i += 1) {
      game = applyAction(game, {
        type: 'commander',
        target: { kind: 'player', index: 1 },
        commanderId: p1Cmdr.id,
        delta: 1,
      }).game;
    }
    const view = unit(game, 'player', 1);
    expect(view.maxIncoming).toBe(21);
    expect(view.out).toBe(true);
    expect(view.reasons).toContain('21 commander damage');
  });

  it('tracks partner commanders separately (11 + 11 is not lethal)', () => {
    let game = gameFor('commander', 2);
    game = applyAction(game, { type: 'addPartner', ownerId: 'p1' }).game;
    const refs = getCommanderRefs(game);
    const first = refs.find((r) => r.ownerId === 'p1' && r.slot === 0)!;
    const partner = refs.find((r) => r.ownerId === 'p1' && r.slot === 1)!;

    for (const ref of [first, partner]) {
      for (let i = 0; i < 11; i += 1) {
        game = applyAction(game, {
          type: 'commander',
          target: { kind: 'player', index: 1 },
          commanderId: ref.id,
          delta: 1,
        }).game;
      }
    }
    const view = unit(game, 'player', 1);
    expect(view.incoming[first.id]).toBe(11);
    expect(view.incoming[partner.id]).toBe(11);
    expect(view.maxIncoming).toBe(11);
    expect(view.out).toBe(false);
    expect(view.sources).toHaveLength(2);
    expect(unit(game, 'player', 0).sources.map((r) => r.ownerId)).toEqual(['p2']);
  });

  it('only allows adding partners once and only in eligible formats', () => {
    expect(applyAction(gameFor('brawl', 2), { type: 'addPartner', ownerId: 'p1' }).changed).toBe(
      false,
    );
    expect(
      applyAction(gameFor('custom', 2, { customCommander: false }), {
        type: 'addPartner',
        ownerId: 'p1',
      }).changed,
    ).toBe(false);
    const added = applyAction(gameFor('pauper-commander', 2), {
      type: 'addPartner',
      ownerId: 'p1',
    });
    expect(added.changed).toBe(true);
    expect(added.label).toBe('Added partner track for Player 1');
    expect(applyAction(added.game, { type: 'addPartner', ownerId: 'p1' }).changed).toBe(false);
  });

  it('uses 16 commander damage limit for Pauper Commander', () => {
    let game = gameFor('pauper-commander', 3);
    const source = getCommanderRefs(game).find((r) => r.ownerId === 'p1')!;
    for (let i = 0; i < 16; i += 1) {
      game = applyAction(game, {
        type: 'commander',
        target: { kind: 'player', index: 2 },
        commanderId: source.id,
        delta: 1,
      }).game;
    }
    expect(unit(game, 'player', 2).reasons).toContain('16 commander damage');
  });
});

describe('Two-Headed Giant & extra counters', () => {
  it('shares life and poison and sums commander damage per team', () => {
    let game = gameFor('twohg-commander');
    const p1Cmdr = getCommanderRefs(game).find((r) => r.ownerId === 'p1')!;
    game = applyAction(game, { type: 'life', target: { kind: 'team', index: 1 }, delta: -10 }).game;
    expect(game.teams[1].life).toBe(50);

    for (let i = 0; i < 15; i += 1) {
      game = applyAction(game, { type: 'poison', target: { kind: 'team', index: 0 }, delta: 1 }).game;
    }
    expect(unit(game, 'team', 0).out).toBe(true);
    expect(unit(game, 'team', 0).reasons).toEqual(['15 poison']);

    for (let i = 0; i < 21; i += 1) {
      game = applyAction(game, {
        type: 'commander',
        target: { kind: 'team', index: 1 },
        commanderId: p1Cmdr.id,
        delta: 1,
      }).game;
    }
    const view = unit(game, 'team', 1);
    expect(view.incoming[p1Cmdr.id]).toBe(21);
    expect(view.out).toBe(true);
    expect(view.reasons).toContain('21 commander damage');
    expect(view.sources.some((s) => s.ownerId === 'p1')).toBe(true);
    expect(view.sources.some((s) => s.ownerId === 'p3')).toBe(false);
  });

  it('adds partner tracks to opposing teams only', () => {
    let game = gameFor('twohg-commander');
    game = applyAction(game, { type: 'addPartner', ownerId: 'p1' }).game;
    expect(game.teams[0].commanderDamage['p1c2']).toBeUndefined();
    expect(game.teams[1].commanderDamage['p1c2']).toBe(0);
    expect(unit(game, 'team', 1).sources.filter((s) => s.ownerId === 'p1')).toHaveLength(2);
    expect(unit(game, 'team', 0).sources.filter((s) => s.ownerId === 'p1')).toHaveLength(0);
  });

  it('keeps energy, experience, and rad per player and surfaces non-zero totals in unit views', () => {
    let game = gameFor('twohg');
    game = applyAction(game, { type: 'extra', playerIndex: 0, field: 'energy', delta: 3 }).game;
    game = applyAction(game, { type: 'extra', playerIndex: 1, field: 'rad', delta: 2 }).game;
    expect(game.players[0].energy).toBe(3);
    expect(game.players[1].energy).toBe(0);
    expect(game.players[1].rad).toBe(2);
    expect(unit(game, 'team', 0).activeExtras).toEqual([
      { field: 'energy', value: 3 },
      { field: 'rad', value: 2 },
    ]);
  });

  it('adds, updates, and removes custom jewel tokens per player', () => {
    let game = gameFor('commander');
    const added = applyAction(game, {
      type: 'addCustomToken',
      playerIndex: 0,
      name: '  Treasure  ',
      color: 'topaz',
    });
    expect(added.changed).toBe(true);
    expect(added.label).toBe('Player 1 added Treasure');
    game = added.game;

    const tokenId = game.players[0].customTokens[0].id;
    expect(game.players[0].customTokens[0]).toMatchObject({
      name: 'Treasure',
      color: 'topaz',
      count: 1,
    });
    expect(unit(game, 'player', 0).customTokens).toHaveLength(1);

    const bumped = applyAction(game, {
      type: 'customToken',
      playerIndex: 0,
      tokenId,
      delta: 4,
    });
    expect(bumped.game.players[0].customTokens[0].count).toBe(5);
    expect(bumped.label).toBe('Player 1 Treasure +4');

    const renamed = applyAction(bumped.game, {
      type: 'renameCustomToken',
      playerIndex: 0,
      tokenId,
      name: 'Gold',
    });
    expect(renamed.game.players[0].customTokens[0].name).toBe('Gold');

    const recolored = applyAction(renamed.game, {
      type: 'recolorCustomToken',
      playerIndex: 0,
      tokenId,
      color: 'ruby',
    });
    expect(recolored.game.players[0].customTokens[0].color).toBe('ruby');

    const removed = applyAction(recolored.game, {
      type: 'removeCustomToken',
      playerIndex: 0,
      tokenId,
    });
    expect(removed.game.players[0].customTokens).toHaveLength(0);
    expect(removed.label).toBe('Player 1 removed Gold');
  });

  it('ignores blank custom token names and enforces MAX_CUSTOM_TOKENS', () => {
    let game = gameFor('constructed');
    expect(
      applyAction(game, { type: 'addCustomToken', playerIndex: 0, name: '   ', color: 'ruby' })
        .changed,
    ).toBe(false);
    for (let i = 0; i < 10; i += 1) {
      game = applyAction(game, {
        type: 'addCustomToken',
        playerIndex: 0,
        name: `Token ${i}`,
        color: 'sapphire',
      }).game;
    }
    expect(game.players[0].customTokens).toHaveLength(8);
  });
});

describe('automatic outcomes', () => {
  it('returns null while multiple seats are alive', () => {
    expect(getAutomaticOutcome(gameFor('constructed', 2))).toBeNull();
  });

  it('declares the last standing player', () => {
    let game = gameFor('constructed', 2);
    game = applyAction(game, { type: 'life', target: { kind: 'player', index: 1 }, delta: -20 }).game;
    expect(getAutomaticOutcome(game)).toEqual({
      kind: 'win',
      value: 'player:p1',
      label: 'Player 1 wins',
    });
  });

  it('detects a draw when every seat is out', () => {
    let game = gameFor('constructed', 2);
    for (const index of [0, 1]) {
      game = applyAction(game, { type: 'poison', target: { kind: 'player', index }, delta: 10 }).game;
    }
    expect(getAutomaticOutcome(game)).toEqual({ kind: 'draw', value: 'draw', label: 'Draw' });
  });

  it('handles Archenemy heroes win, archenemy win, and draw', () => {
    let heroesWin = gameFor('archenemy');
    heroesWin = applyAction(heroesWin, {
      type: 'life',
      target: { kind: 'player', index: 0 },
      delta: -40,
    }).game;
    expect(getAutomaticOutcome(heroesWin)).toEqual({
      kind: 'win',
      value: 'heroes',
      label: 'The heroes win',
    });

    let bossWin = gameFor('archenemy');
    for (const index of [1, 2, 3]) {
      bossWin = applyAction(bossWin, {
        type: 'life',
        target: { kind: 'player', index },
        delta: -20,
      }).game;
    }
    expect(getAutomaticOutcome(bossWin)).toEqual({
      kind: 'win',
      value: 'player:p1',
      label: 'Archenemy wins',
    });

    const draw = applyAction(bossWin, {
      type: 'life',
      target: { kind: 'player', index: 0 },
      delta: -40,
    }).game;
    expect(getAutomaticOutcome(draw)).toEqual({ kind: 'draw', value: 'draw', label: 'Draw' });
  });

  it('declares a team winner when the opposing team is eliminated', () => {
    let game = gameFor('twohg');
    game = applyAction(game, { type: 'life', target: { kind: 'team', index: 1 }, delta: -30 }).game;
    expect(getAutomaticOutcome(game)?.label).toBe('Player 1 & Player 2 win');
  });

  it('restarts a game with the same players and rules while clearing all damage and tokens', () => {
    let game = gameFor('commander', 4, {
      names: ['Jace', 'Chandra', 'Liliana', 'Nissa', 'Player 5', 'Player 6'],
    });
    game = applyAction(game, { type: 'life', target: { kind: 'player', index: 0 }, delta: -18 }).game;
    game = applyAction(game, { type: 'poison', target: { kind: 'player', index: 1 }, delta: 6 }).game;
    game = applyAction(game, { type: 'addPartner', ownerId: 'p1' }).game;
    game = applyAction(game, { type: 'extra', playerIndex: 0, field: 'energy', delta: 5 }).game;
    game = applyAction(game, {
      type: 'addCustomToken',
      playerIndex: 0,
      name: 'Treasure',
      color: 'topaz',
    }).game;

    const fresh = restartGame(game);
    expect(fresh.id).not.toBe(game.id);
    expect(fresh.players.map((p) => p.name)).toEqual(['Jace', 'Chandra', 'Liliana', 'Nissa']);
    expect(fresh.players.map((p) => p.life)).toEqual([40, 40, 40, 40]);
    expect(fresh.players.every((p) => p.poison === 0 && p.energy === 0)).toBe(true);
    expect(fresh.players.every((p) => p.commanders.length === 1 && p.customTokens.length === 0)).toBe(
      true,
    );
    expect(fresh.log).toEqual([]);

    let teamGame = gameFor('twohg');
    teamGame = applyAction(teamGame, { type: 'life', target: { kind: 'team', index: 0 }, delta: -12 }).game;
    const freshTeam = restartGame(teamGame);
    expect(freshTeam.teams.map((t) => t.life)).toEqual([30, 30]);
  });

  it('appends settled log entries immutably and caps history at MAX_LOG_ENTRIES', () => {
    let game = gameFor('commander');
    // Raw actions do not write immediately; logs are committed via appendLogEntry after settle delay.
    game = applyAction(game, { type: 'life', target: { kind: 'player', index: 0 }, delta: -5 }).game;
    expect(game.log).toEqual([]);

    const logged = appendLogEntry(game, {
      kind: 'life-loss',
      actor: 'Player 1',
      color: 'azure',
      text: '−5 life',
      total: 35,
    });
    expect(game.log).toEqual([]);
    expect(logged.log).toHaveLength(1);
    expect(logged.log[0]).toMatchObject({
      kind: 'life-loss',
      actor: 'Player 1',
      text: '−5 life',
      total: 35,
    });

    let capped = logged;
    for (let i = 0; i < MAX_LOG_ENTRIES + 10; i += 1) {
      capped = appendLogEntry(capped, {
        kind: 'poison',
        actor: 'Player 2',
        color: 'ember',
        text: `+1 poison`,
        total: i + 1,
      });
    }
    expect(capped.log).toHaveLength(MAX_LOG_ENTRIES);
  });
});

describe('storage & setup sanitization', () => {
  it('sanitizes broken setup input safely', () => {
    const clean = sanitizeSetup({
      formatId: 'invalid-format',
      players: 99,
      customLife: -50,
      customCommander: 'yes',
      customCommanderThreshold: 500,
    });
    expect(clean.formatId).toBe('commander');
    expect(clean.players).toBe(4);
    expect(clean.customLife).toBe(1);
    expect(clean.customCommander).toBe(false);
    expect(clean.customCommanderThreshold).toBe(99);
  });

  it('caps restored undo history at UNDO_LIMIT and drops malformed undo snapshots', () => {
    const game = gameFor('commander');
    const manyUndos = Array.from({ length: UNDO_LIMIT + 15 }, (_, i) => ({
      label: `Step ${i}`,
      game,
    }));
    const corruptedUndo = {
      label: 'Corrupt step',
      game: { formatId: 'commander', formatName: 'Commander', players: [{ id: 'p1' }], teams: [] },
    };
    const parsed = parseStore({
      version: 1,
      setup: makeSetup('commander'),
      active: { game, undo: [...manyUndos, corruptedUndo, { bad: true }] },
      prefs: { keepAwake: false, haptics: 'nope' },
    });
    expect(parsed.active?.undo).toHaveLength(UNDO_LIMIT);
    expect(parsed.active?.undo.every((entry) => entry.label !== 'Corrupt step')).toBe(true);
    expect(parsed.prefs.keepAwake).toBe(false);
    expect(parsed.prefs.haptics).toBe(true);
  });

  it('rejects truncated or corrupted active games instead of crashing getUnitViews', () => {
    // Exact crash scenario: player object missing commanders/commanderDamage/numeric fields
    const truncated = parseStore({
      version: 1,
      setup: makeSetup('commander'),
      active: {
        game: {
          formatId: 'commander',
          formatName: 'Commander',
          teamMode: false,
          archenemy: false,
          poisonLimit: 10,
          commanderDamageLimit: 21,
          players: [{ id: 'p1' }, { id: 'p2' }],
          teams: [],
        },
        undo: [],
      },
      prefs: { keepAwake: true, haptics: true },
    });
    expect(truncated.active).toBeNull();

    // Missing teams in teamMode
    const brokenTeams = sanitizeGame({
      ...gameFor('twohg'),
      teams: [{ id: 'team-a', name: 'Team 1', playerIds: ['missing'], life: 30, poison: 0, commanderDamage: {} }],
    });
    expect(brokenTeams).toBeNull();

    // Non-finite life or missing commanders array
    const valid = gameFor('commander');
    const badLife = structuredClone(valid) as unknown as Record<string, unknown>;
    (badLife.players as Record<string, unknown>[])[0].life = Number.NaN;
    expect(sanitizeGame(badLife)).toBeNull();

    const badCommanders = structuredClone(valid) as unknown as Record<string, unknown>;
    (badCommanders.players as Record<string, unknown>[])[0].commanders = [];
    expect(sanitizeGame(badCommanders)).toBeNull();

    // Unknown formatId
    expect(sanitizeGame({ ...valid, formatId: 'unknown-format' })).toBeNull();

    // Duplicate player IDs
    const dupIds = structuredClone(valid);
    dupIds.players[1].id = dupIds.players[0].id;
    expect(sanitizeGame(dupIds)).toBeNull();
  });

  it('round-trips valid saved games safely through parseStore and getUnitViews', () => {
    let game = gameFor('twohg-commander');
    game = applyAction(game, { type: 'addPartner', ownerId: 'p1' }).game;
    game = applyAction(game, { type: 'life', target: { kind: 'team', index: 1 }, delta: -7 }).game;

    const restored = parseStore(
      JSON.parse(
        JSON.stringify({
          version: 1,
          setup: makeSetup('twohg-commander'),
          active: { game, undo: [{ label: 'Test', game }] },
          prefs: { keepAwake: true, haptics: false },
        }),
      ),
    );
    expect(restored.active).not.toBeNull();
    expect(getUnitViews(restored.active!.game)[1].life).toBe(53);
    expect(getAutomaticOutcome(restored.active!.game)).toBeNull();
  });
});
