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
  nextDayNight,
  restartGame,
  type Game,
} from './game';
import { parseStore, sanitizeGame, UNDO_LIMIT } from './storage';
import {
  DIE_SIDES,
  flipCoins,
  formatDuration,
  MAX_ROLL_HISTORY,
  pushRollHistory,
  rollDice,
  runHighRoll,
  type IntRng,
} from './tabletop';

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

  it('loads legacy v1.1.2 saved games without v1.2.0 designation fields cleanly', () => {
    const legacyGame = structuredClone(gameFor('commander')) as unknown as Record<string, unknown>;
    delete legacyGame.monarchUnitId;
    delete legacyGame.initiativeUnitId;
    delete legacyGame.dayNight;
    for (const p of legacyGame.players as Record<string, unknown>[]) {
      delete p.citysBlessing;
    }

    const parsed = parseStore({
      version: 1,
      setup: makeSetup('commander'),
      active: { game: legacyGame, undo: [] },
      prefs: { keepAwake: true, haptics: true, tabletopFlip: true, ambientSmoke: true },
    });

    expect(parsed.active).not.toBeNull();
    const restored = parsed.active!.game;
    expect(restored.monarchUnitId).toBeNull();
    expect(restored.initiativeUnitId).toBeNull();
    expect(restored.dayNight).toBeNull();
    expect(restored.players.every((p) => p.citysBlessing === false)).toBe(true);
    expect(getUnitViews(restored).every((u) => !u.isMonarch && !u.hasInitiative && !u.hasCitysBlessing)).toBe(
      true,
    );
  });

  it('sanitizes bogus designation unit IDs, invalid dayNight, and non-boolean citysBlessing', () => {
    const rawSolo = structuredClone(gameFor('commander')) as unknown as Record<string, unknown>;
    rawSolo.monarchUnitId = 'nonexistent-unit';
    rawSolo.initiativeUnitId = 12345;
    rawSolo.dayNight = 'eclipse';
    (rawSolo.players as Record<string, unknown>[])[0].citysBlessing = 'yes';
    (rawSolo.players as Record<string, unknown>[])[1].citysBlessing = 1;
    (rawSolo.players as Record<string, unknown>[])[2].citysBlessing = true;

    const cleanSolo = sanitizeGame(rawSolo);
    expect(cleanSolo).not.toBeNull();
    expect(cleanSolo!.monarchUnitId).toBeNull();
    expect(cleanSolo!.initiativeUnitId).toBeNull();
    expect(cleanSolo!.dayNight).toBeNull();
    expect(cleanSolo!.players.map((p) => p.citysBlessing)).toEqual([false, false, true, false]);

    // In 2HG team mode, raw player IDs are NOT valid team unit IDs for Monarch/Initiative
    const rawTeam = structuredClone(gameFor('twohg')) as unknown as Record<string, unknown>;
    rawTeam.monarchUnitId = 'p1';
    rawTeam.initiativeUnitId = 'team-b';
    rawTeam.dayNight = 'night';

    const cleanTeam = sanitizeGame(rawTeam);
    expect(cleanTeam).not.toBeNull();
    expect(cleanTeam!.monarchUnitId).toBeNull();
    expect(cleanTeam!.initiativeUnitId).toBe('team-b');
    expect(cleanTeam!.dayNight).toBe('night');

    // Valid designations & designation/roll log entries round-trip intact
    let rich = gameFor('commander');
    rich = applyAction(rich, { type: 'setMonarch', unitId: 'p2' }).game;
    rich = applyAction(rich, { type: 'setInitiative', unitId: 'p3' }).game;
    rich = applyAction(rich, { type: 'setDayNight', value: 'day' }).game;
    rich = applyAction(rich, { type: 'citysBlessing', playerIndex: 0, value: true }).game;
    rich = appendLogEntry(rich, {
      kind: 'roll',
      actor: 'Table',
      color: 'azure',
      text: 'High Roll: Player 1 goes first (rolled 19)',
    });

    const roundTripped = parseStore(
      JSON.parse(
        JSON.stringify({
          version: 1,
          setup: makeSetup('commander'),
          active: { game: rich, undo: [] },
          prefs: { keepAwake: true, haptics: true, tabletopFlip: true, ambientSmoke: true },
        }),
      ),
    );
    const g = roundTripped.active!.game;
    expect(g.monarchUnitId).toBe('p2');
    expect(g.initiativeUnitId).toBe('p3');
    expect(g.dayNight).toBe('day');
    expect(g.players[0].citysBlessing).toBe(true);
    expect(g.log[0].kind).toBe('roll');
    expect(g.log[1].kind).toBe('designation');
  });
});

describe('tabletop designations', () => {
  it('enforces Monarch exclusivity, transfer, clear, undo, restart, and log entries', () => {
    const start = gameFor('commander');
    expect(start.monarchUnitId).toBeNull();

    // Claim on Player 1
    const claim1 = applyAction(start, { type: 'setMonarch', unitId: 'p1' });
    expect(claim1.changed).toBe(true);
    expect(claim1.game.monarchUnitId).toBe('p1');
    expect(unit(claim1.game, 'player', 0).isMonarch).toBe(true);
    expect(unit(claim1.game, 'player', 1).isMonarch).toBe(false);
    expect(claim1.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Player 1',
      text: 'Became the Monarch',
    });

    // Re-claiming same holder is a no-op
    expect(applyAction(claim1.game, { type: 'setMonarch', unitId: 'p1' }).changed).toBe(false);
    // Bogus unit ID is rejected
    expect(applyAction(claim1.game, { type: 'setMonarch', unitId: 'p99' }).changed).toBe(false);

    // Transfer to Player 2 automatically removes from Player 1
    const transfer = applyAction(claim1.game, { type: 'setMonarch', unitId: 'p2' });
    expect(transfer.changed).toBe(true);
    expect(transfer.game.monarchUnitId).toBe('p2');
    expect(unit(transfer.game, 'player', 0).isMonarch).toBe(false);
    expect(unit(transfer.game, 'player', 1).isMonarch).toBe(true);
    expect(transfer.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Player 2',
      text: 'Took the Monarch from Player 1',
    });

    // Undo restores previous immutable snapshot cleanly (both state and log)
    expect(claim1.game.monarchUnitId).toBe('p1');
    expect(claim1.game.log).toHaveLength(1);

    // Clear Monarch
    const cleared = applyAction(transfer.game, { type: 'setMonarch', unitId: null });
    expect(cleared.changed).toBe(true);
    expect(cleared.game.monarchUnitId).toBeNull();
    expect(cleared.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Player 2',
      text: 'No longer the Monarch',
    });
    expect(applyAction(cleared.game, { type: 'setMonarch', unitId: null }).changed).toBe(false);

    // Restart clears Monarch
    const restarted = restartGame(transfer.game);
    expect(restarted.monarchUnitId).toBeNull();
    expect(restarted.log).toEqual([]);
  });

  it('enforces The Initiative exclusivity, transfer, clear, undo, restart, and log entries', () => {
    const start = gameFor('twohg');
    // Reject player ID in team mode
    expect(applyAction(start, { type: 'setInitiative', unitId: 'p1' }).changed).toBe(false);

    const claim = applyAction(start, { type: 'setInitiative', unitId: 'team-a' });
    expect(claim.changed).toBe(true);
    expect(claim.game.initiativeUnitId).toBe('team-a');
    expect(unit(claim.game, 'team', 0).hasInitiative).toBe(true);
    expect(unit(claim.game, 'team', 1).hasInitiative).toBe(false);
    expect(claim.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Player 1 & Player 2',
      text: 'Took the Initiative',
    });

    const transfer = applyAction(claim.game, { type: 'setInitiative', unitId: 'team-b' });
    expect(transfer.changed).toBe(true);
    expect(transfer.game.initiativeUnitId).toBe('team-b');
    expect(unit(transfer.game, 'team', 0).hasInitiative).toBe(false);
    expect(unit(transfer.game, 'team', 1).hasInitiative).toBe(true);
    expect(transfer.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Player 3 & Player 4',
      text: 'Took the Initiative from Player 1 & Player 2',
    });

    // Snapshot undo preserves previous holder
    expect(claim.game.initiativeUnitId).toBe('team-a');

    const cleared = applyAction(transfer.game, { type: 'setInitiative', unitId: null });
    expect(cleared.changed).toBe(true);
    expect(cleared.game.initiativeUnitId).toBeNull();
    expect(cleared.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Player 3 & Player 4',
      text: 'No longer has the Initiative',
    });

    const restarted = restartGame(transfer.game);
    expect(restarted.initiativeUnitId).toBeNull();
    expect(restarted.log).toEqual([]);
  });

  it('toggles Day / Night, supports cycle helper, clears on restart, and logs cleanly', () => {
    expect(nextDayNight(null)).toBe('day');
    expect(nextDayNight('day')).toBe('night');
    expect(nextDayNight('night')).toBeNull();

    let game = gameFor('constructed');
    expect(game.dayNight).toBeNull();
    expect(applyAction(game, { type: 'setDayNight', value: null }).changed).toBe(false);

    const day = applyAction(game, { type: 'setDayNight', value: 'day' });
    expect(day.changed).toBe(true);
    expect(day.game.dayNight).toBe('day');
    expect(day.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Table',
      text: 'It became Day',
    });

    const night = applyAction(day.game, { type: 'setDayNight', value: 'night' });
    expect(night.changed).toBe(true);
    expect(night.game.dayNight).toBe('night');
    expect(night.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Table',
      text: 'It became Night',
    });

    const restarted = restartGame(night.game);
    expect(restarted.dayNight).toBeNull();
    expect(restarted.log).toEqual([]);

    const off = applyAction(night.game, { type: 'setDayNight', value: null });
    expect(off.changed).toBe(true);
    expect(off.game.dayNight).toBeNull();
    expect(off.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Table',
      text: 'Cleared Day / Night',
    });
  });

  it("tracks City's Blessing per player, surfaces on 2HG team view, resets on restart, and logs cleanly", () => {
    let solo = gameFor('commander');
    const ascend = applyAction(solo, { type: 'citysBlessing', playerIndex: 1 });
    expect(ascend.changed).toBe(true);
    expect(ascend.game.players[1].citysBlessing).toBe(true);
    expect(unit(ascend.game, 'player', 1).hasCitysBlessing).toBe(true);
    expect(unit(ascend.game, 'player', 0).hasCitysBlessing).toBe(false);
    expect(ascend.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Player 2',
      text: "Gained the City's Blessing",
    });

    // No-op when setting to same explicit value
    expect(
      applyAction(ascend.game, { type: 'citysBlessing', playerIndex: 1, value: true }).changed,
    ).toBe(false);

    const clear = applyAction(ascend.game, { type: 'citysBlessing', playerIndex: 1 });
    expect(clear.changed).toBe(true);
    expect(clear.game.players[1].citysBlessing).toBe(false);
    expect(clear.game.log[0]).toMatchObject({
      kind: 'designation',
      actor: 'Player 2',
      text: "Lost the City's Blessing",
    });

    // 2HG team view surfaces City's Blessing when either teammate has ascended
    let teamGame = gameFor('twohg');
    teamGame = applyAction(teamGame, { type: 'citysBlessing', playerIndex: 1, value: true }).game;
    expect(teamGame.players[0].citysBlessing).toBe(false);
    expect(teamGame.players[1].citysBlessing).toBe(true);
    expect(unit(teamGame, 'team', 0).hasCitysBlessing).toBe(true);
    expect(unit(teamGame, 'team', 1).hasCitysBlessing).toBe(false);

    const restarted = restartGame(teamGame);
    expect(restarted.players.every((p) => p.citysBlessing === false)).toBe(true);
    expect(unit(restarted, 'team', 0).hasCitysBlessing).toBe(false);
  });
});

describe('tabletop dice, coin & high-roll tools', () => {
  function seqRng(values: number[]): IntRng {
    let idx = 0;
    return (maxExclusive: number) => {
      const value = values[idx % values.length] ?? 0;
      idx += 1;
      return ((value % maxExclusive) + maxExclusive) % maxExclusive;
    };
  }

  it('rolls all supported dice types with deterministic RNG and clamps quantity 1..6', () => {
    expect(DIE_SIDES).toEqual([4, 6, 8, 10, 12, 20, 100]);

    const d20 = rollDice(20, 3, seqRng([0, 19, 10]));
    expect(d20.sides).toBe(20);
    expect(d20.count).toBe(3);
    expect(d20.rolls).toEqual([1, 20, 11]);
    expect(d20.total).toBe(32);

    const clampedHigh = rollDice(6, 99, seqRng([5]));
    expect(clampedHigh.count).toBe(6);
    expect(clampedHigh.rolls).toEqual([6, 6, 6, 6, 6, 6]);
    expect(clampedHigh.total).toBe(36);

    const clampedLow = rollDice(100, 0, seqRng([99]));
    expect(clampedLow.count).toBe(1);
    expect(clampedLow.rolls).toEqual([100]);
  });

  it('flips fair coins with deterministic RNG and clamps quantity 1..5', () => {
    const multi = flipCoins(5, seqRng([0, 1, 0, 0, 1]));
    expect(multi.count).toBe(5);
    expect(multi.flips).toEqual(['heads', 'tails', 'heads', 'heads', 'tails']);
    expect(multi.heads).toBe(3);
    expect(multi.tails).toBe(2);

    const clamped = flipCoins(20, seqRng([1]));
    expect(clamped.count).toBe(5);
    expect(clamped.tails).toBe(5);
  });

  it('resolves High-Roll with automatic multi-round tie-breakers and clean log text', () => {
    expect(runHighRoll([])).toBeNull();

    const participants = [
      { id: 'p1', name: 'Jace', color: 'azure' },
      { id: 'p2', name: 'Chandra', color: 'ember' },
      { id: 'p3', name: 'Liliana', color: 'violet' },
    ];

    // Round 1: Jace=18 (17+1), Chandra=18 (17+1), Liliana=7 (6+1) -> Jace & Chandra tie!
    // Round 2 (tie-breaker for Jace & Chandra only): Jace=9 (8+1), Chandra=15 (14+1) -> Chandra wins!
    const result = runHighRoll(participants, seqRng([17, 17, 6, 8, 14]));
    expect(result).not.toBeNull();
    expect(result!.rounds).toHaveLength(2);
    expect(result!.rounds[0].tiedIds).toEqual(['p1', 'p2']);
    expect(result!.rounds[0].highest).toBe(18);
    expect(result!.rounds[1].rolls.map((r) => r.participantId)).toEqual(['p1', 'p2']);
    expect(result!.rounds[1].tiedIds).toEqual([]);
    expect(result!.winner).toEqual(participants[1]);
    expect(result!.winningRoll).toBe(15);
    expect(result!.logText).toBe('High Roll: Chandra goes first (rolled 15)');

    // Degenerate always-tying RNG terminates safely at the cap without looping forever
    const capped = runHighRoll(participants, () => 19);
    expect(capped).not.toBeNull();
    expect(capped!.rounds).toHaveLength(20);
  });

  it('caps session roll history at MAX_ROLL_HISTORY and formats timer durations cleanly', () => {
    let history = [] as ReturnType<typeof pushRollHistory>;
    for (let i = 0; i < MAX_ROLL_HISTORY + 5; i += 1) {
      history = pushRollHistory(history, rollDice(6, 1, seqRng([i])));
    }
    expect(history).toHaveLength(MAX_ROLL_HISTORY);

    expect(formatDuration(-5)).toBe('00:00');
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(120)).toBe('02:00');
    expect(formatDuration(300)).toBe('05:00');
    expect(formatDuration(3000)).toBe('50:00');
    expect(formatDuration(3661)).toBe('1:01:01');
  });
});
