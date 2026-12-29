// Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/engine.js'); require('../js/packs.js'); require('../js/cards.js');
const { engine: E, packs: K, builtinPacks } = globalThis.P3;

function makeEnv(seed = 1) {
  let a = seed >>> 0, ids = 0;
  const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const env = { t: 1000, now: () => env.t, utc: () => 1.8e12 + env.t, randInt: (n) => Math.floor(rnd() * n), id: () => `id${++ids}`, rnd };
  return env;
}
const mkCards = (n) => Array.from({ length: n }, (_, i) => ({ id: `c${i}`, text: `Term ${i}`, packId: 'x' }));
const mkTeams = (sizes) => { let k = 0; return sizes.map((n, i) => ({ id: `t${i}`, name: `Team ${i}`, colorKey: 'a', players: Array.from({ length: n }, () => ({ id: `p${k}`, name: `Player ${k++}` })) })); };

function setup({ sizes = [2, 2], N = 20, sec = 30, env = makeEnv(), pool = 200, startTeam = 't0' } = {}) {
  const r = E.createGame({ config: { deckSize: N, turnMs: sec * 1000 }, teams: mkTeams(sizes), cards: mkCards(pool), startTeam }, env);
  assert.ok(r.ok, JSON.stringify(r.errors));
  const g = { s: r.state, env };
  g.raw = (type, args = {}) => { const res = E.apply(g.s, { type, ...args }, env); g.s = res.state; assert.deepEqual(E.checkInvariants(g.s), []); return res; };
  g.do = (type, args) => { const res = g.raw(type, args); assert.ok(res.ok, `${type}: ${res.error}`); return res; };
  let act = 0;
  g.resolve = (outcome, extra = {}) => g.raw('ResolveCard', { turnId: g.s.turn.id, cardId: g.s.round.current, outcome, actionId: `a${act++}`, ...extra });
  g.start = () => g.do('StartTurn', { expectedTeamId: E.activeTeam(g.s).id, expectedPlayerId: E.activePlayer(g.s).id });
  g.expire = () => { env.t = g.s.turn.deadline; g.do('ExpireTurn', { turnId: g.s.turn.id }); };
  g.confirm = () => g.do('ConfirmTurn', { turnId: g.s.turn.id });
  g.select = () => { while (g.s.phase === 'selection') { const a = E.nextSelection(g.s); g.do('ConfirmCardSelection', { playerId: a.playerId, discardedCardIds: a.cardIds.slice(0, 2) }); } };
  g.clearRound = (ms = 0) => { g.start(); env.t += ms; while (g.s.phase === 'turn') g.resolve('correct'); };
  return g;
}
const ready = (o) => { const g = setup(o); g.select(); return g; };
const kept = (s) => s.assignments.map((a) => a.cardIds.length - a.discarded.length);

test('AT-01/02 q/r split', () => {
  let g = ready({ sizes: [4, 4], N: 40, pool: 56 });
  assert.equal(new Set(g.s.pool).size, 40); assert.ok(kept(g.s).every((n) => n === 5));
  g = ready({ sizes: [3, 3], N: 40 });
  assert.deepEqual(kept(g.s).sort(), [6, 6, 7, 7, 7, 7]);
});
test('AT-03 too few terms', () => {
  const r = E.createGame({ config: { deckSize: 40, turnMs: 30000 }, teams: mkTeams([4, 4]), cards: mkCards(55) }, makeEnv());
  assert.equal(r.ok, false); assert.equal(r.errors[0].code, 'NOT_ENOUGH_CARDS'); assert.equal(r.errors[0].missing, 1); assert.equal(r.errors[0].maxDeck, 39);
});
test('AT-04 discarding: exactly two, own cards only, no repeats', () => {
  const g = setup(); const [a, b] = g.s.assignments;
  const sel = (playerId, ids) => g.raw('ConfirmCardSelection', { playerId, discardedCardIds: ids }).error;
  assert.equal(sel(a.playerId, a.cardIds.slice(0, 1)), 'BAD_DISCARD_COUNT');
  assert.equal(sel(a.playerId, a.cardIds.slice(0, 3)), 'BAD_DISCARD_COUNT');
  assert.equal(sel(a.playerId, [a.cardIds[0], a.cardIds[0]]), 'BAD_DISCARD_COUNT');
  assert.equal(sel(a.playerId, [a.cardIds[0], b.cardIds[0]]), 'FOREIGN_CARD');
  assert.equal(sel(b.playerId, b.cardIds.slice(0, 2)), 'WRONG_PLAYER');
  assert.equal(sel(a.playerId, a.cardIds.slice(0, 2)), undefined);
  assert.equal(sel(a.playerId, a.cardIds.slice(0, 2)), 'WRONG_PLAYER');
});
test('AT-05/06 round 1 has no passing and no wrong answer', () => {
  const g = ready(); g.start(); const c = g.s.round.current;
  assert.equal(g.resolve('passed').error, 'OUTCOME_NOT_ALLOWED'); assert.equal(g.resolve('wrong').error, 'OUTCOME_NOT_ALLOWED');
  assert.equal(g.s.round.current, c); assert.equal(g.s.scores.length, 0);
});
test('AT-07 illegal clue in round 1', () => {
  const g = ready(); g.start(); g.resolve('correct'); g.resolve('correct'); const c = g.s.round.current; g.resolve('illegal');
  assert.equal(g.s.phase, 'turnReview'); g.confirm();
  assert.equal(E.standings(g.s)[0].total, 2); assert.ok(g.s.round.available.includes(c));
});
function toRound2(o) { const g = ready(o); g.clearRound(29500); g.confirm(); g.do('ContinueRoundTransition', { carryRemainingTime: false }); return g; }
test('AT-08/09 deferred cards in round 2 end the turn, not the round', () => {
  const g = toRound2(); g.start(); const x = g.s.round.current; g.resolve('passed');
  for (let i = 0; i < 18; i++) { assert.notEqual(g.s.round.current, x); g.resolve(i % 2 ? 'correct' : 'wrong'); }
  assert.equal(g.s.phase, 'turn'); g.resolve('correct');
  assert.equal(g.s.phase, 'turnReview'); assert.equal(g.s.turn.endReason, 'exhausted'); g.confirm();
  assert.equal(g.s.round.no, 2); assert.ok(g.s.round.available.includes(x)); assert.equal(E.nextTurnMs(g.s), 30000);
});
test('AT-10 double tap and stale version', () => {
  const g = ready(); g.start(); const cardId = g.s.round.current;
  g.resolve('correct', { actionId: 'x' });
  assert.equal(g.resolve('correct', { cardId, actionId: 'y' }).error, 'STALE_CARD');
  assert.equal(g.resolve('correct', { actionId: 'x' }).error, 'DUPLICATE_ACTION');
  assert.equal(g.raw('ExpireTurn', { turnId: g.s.turn.id, expectedVersion: 1 }).error, 'STALE_VERSION');
  assert.equal(g.s.scores.length, 1);
});
test('AT-11/12 expiry and the deadline boundary', () => {
  let g = ready(); g.start(); g.env.t = g.s.turn.deadline - 1;
  assert.equal(g.raw('ExpireTurn', { turnId: g.s.turn.id }).error, 'NOT_EXPIRED'); assert.ok(g.resolve('correct').ok);
  g.env.t += 1; assert.equal(g.resolve('correct').error, 'TIME_EXPIRED');
  assert.equal(g.s.phase, 'turnReview'); assert.equal(g.s.turn.endReason, 'timeout'); assert.equal(E.turnHits(g.s).length, 1);
});
test('AT-13/14/16 time carry-over, same player, same set, then a single rotation', () => {
  const g = ready({ sizes: [2, 2] }); const pool = [...g.s.pool]; const who = E.activePlayer(g.s).id;
  g.clearRound(23000); assert.equal(g.s.phase, 'turnReview'); g.env.t += 60000; g.confirm();
  assert.equal(g.s.phase, 'roundReview'); assert.equal(g.s.carry.ms, 7000);
  const order = [...g.s.pool]; g.do('ContinueRoundTransition', { carryRemainingTime: true });
  assert.equal(E.activePlayer(g.s).id, who); assert.equal(E.nextTurnMs(g.s), 7000); assert.deepEqual(g.s.pool, pool);
  assert.deepEqual([...g.s.round.available].sort(), [...pool].sort()); assert.notDeepEqual(g.s.round.available, order);
  g.start(); assert.ok(g.s.turn.continuationOf); g.expire(); g.confirm();
  assert.equal(E.activeTeam(g.s).id, 't1'); assert.equal(g.s.teams[0].next, 1); assert.equal(E.nextTurnMs(g.s), 30000);
});
test('AT-15 yielding and the 1 s threshold', () => {
  let g = ready(); g.clearRound(23000); g.confirm(); g.do('ContinueRoundTransition', { carryRemainingTime: false });
  assert.equal(E.activeTeam(g.s).id, 't1'); assert.equal(g.s.teams[0].next, 1); assert.equal(E.nextTurnMs(g.s), 30000);
  g = ready(); g.clearRound(29001); g.confirm(); assert.equal(g.s.carry, null);
  assert.equal(g.raw('ContinueRoundTransition', { carryRemainingTime: true }).error, 'NO_CARRY');
});
test('AT-18 revoking the last hit', () => {
  const g = ready(); g.clearRound(5000); const id = E.turnHits(g.s).at(-1).cardId;
  g.do('RevokeProvisionalScore', { turnId: g.s.turn.id, cardId: id });
  assert.equal(g.raw('RevokeProvisionalScore', { turnId: g.s.turn.id, cardId: id }).error, 'NO_SUCH_SCORE');
  g.confirm(); assert.equal(g.s.phase, 'handoff'); assert.equal(g.s.round.no, 1); assert.deepEqual(g.s.round.available, [id]); assert.equal(E.nextTurnMs(g.s), 30000);
});
test('AT-17/19/20 full game, 3N points, tie, finished game is immutable', () => {
  const g = ready({ sizes: [2, 2] });
  for (let r = 1; r <= 3; r++) {
    g.start(); for (let i = 0; i < 10; i++) g.resolve('correct'); g.expire(); g.confirm();
    g.clearRound(29500); g.confirm(); if (r < 3) g.do('ContinueRoundTransition', { carryRemainingTime: false });
  }
  assert.equal(g.s.phase, 'finished'); assert.equal(E.winners(g.s).length, 2);
  assert.equal(E.standings(g.s).reduce((n, r) => n + r.total, 0), 60);
  assert.equal(g.raw('AbortGame').error, 'BAD_STATE'); assert.equal(g.raw('ConfirmTurn', { turnId: g.s.turn.id }).error, 'BAD_STATE');
});
test('AT-22 recovering an interrupted turn after serialization', () => {
  const g = ready(); g.start(); g.resolve('correct'); const c = g.s.round.current;
  g.s = JSON.parse(JSON.stringify(g.s)); g.do('RecoverInterruptedTurn');
  assert.equal(g.s.phase, 'turnReview'); assert.equal(E.turnHits(g.s).length, 1); g.confirm(); assert.ok(g.s.round.available.includes(c));
});
test('AT-24 3×2 rotation', () => {
  const g = ready({ sizes: [2, 2, 2] }); const seen = [];
  for (let i = 0; i < 6; i++) { seen.push(E.activePlayer(g.s).id); g.start(); g.resolve('correct'); g.expire(); g.confirm(); }
  assert.deepEqual(seen, ['p0', 'p2', 'p4', 'p1', 'p3', 'p5']); assert.equal(E.activePlayer(g.s).id, 'p0');
});
test('AT-25 stall', () => {
  const g = ready(); const pool = [...g.s.pool];
  g.start(); g.expire(); g.confirm(); assert.equal(g.s.stalled, false);
  g.start(); g.expire(); g.confirm(); assert.equal(g.s.stalled, true); assert.deepEqual(g.s.pool, pool);
  g.do('DismissStall'); g.start(); g.expire(); g.confirm(); assert.equal(g.s.stalled, false);
});
test('pause keeps the card and time, and survives saving', () => {
  const g = ready(); g.start(); const c = g.s.round.current; const turnId = g.s.turn.id;
  g.env.t += 10000; g.do('PauseTurn', { turnId });
  assert.equal(g.resolve('correct').error, 'BAD_STATE'); assert.equal(g.raw('ExpireTurn', { turnId }).error, 'BAD_STATE');
  g.s = JSON.parse(JSON.stringify(g.s)); g.env.t = 5; g.do('ResumeTurn', { turnId });
  assert.equal(g.s.round.current, c); assert.equal(g.s.turn.deadline, 20005); assert.equal(g.s.turn.pauses, 1);
  g.env.t = 20005; assert.equal(g.raw('PauseTurn', { turnId }).error, 'TIME_EXPIRED'); assert.equal(g.s.turn.endReason, 'timeout');
});
test('crediting the last and a passed term afterwards', () => {
  const g = toRound2(); g.start(); const turnId = g.s.turn.id; const skipped = g.s.round.current; g.resolve('passed'); const last = g.s.round.current; const unseen = g.s.round.available[0];
  assert.equal(g.raw('GrantProvisionalScore', { turnId, cardId: last }).error, 'BAD_STATE');
  g.expire(); assert.equal(E.lastUnresolved(g.s), last);
  g.do('GrantProvisionalScore', { turnId, cardId: last }); assert.equal(E.lastUnresolved(g.s), null);
  g.do('GrantProvisionalScore', { turnId, cardId: skipped });
  for (const id of [last, unseen]) assert.equal(g.raw('GrantProvisionalScore', { turnId, cardId: id }).error, 'NO_SUCH_CARD');
  g.do('RevokeProvisionalScore', { turnId, cardId: last }); g.do('GrantProvisionalScore', { turnId, cardId: last });
  g.confirm(); assert.equal(E.roundScores(g.s).length, 2); assert.ok(!g.s.round.available.includes(last));
});
test('a correction that completes the round: carry-over only if time remained', () => {
  for (const [end, carry] of [['timeout', null], ['exhausted', 20000]]) {
    const g = toRound2(); g.start(); const id = g.s.round.current;
    if (end === 'exhausted') { g.resolve('passed'); for (let i = 0; i < 18; i++) g.resolve('correct'); g.env.t += 10000; g.resolve('correct'); } else { for (let i = 0; i < 19; i++) g.resolve('correct'); g.expire(); }
    assert.equal(g.s.turn.endReason, end); const cardId = end === 'timeout' ? E.lastUnresolved(g.s) : id;
    g.do('GrantProvisionalScore', { turnId: g.s.turn.id, cardId }); g.confirm();
    assert.equal(g.s.phase, 'roundReview'); assert.equal(g.s.carry && g.s.carry.ms, carry);
  }
});
test('returning to the turn after an accidental illegal clue', () => {
  const g = ready(); g.start(); const turnId = g.s.turn.id; g.resolve('correct'); g.env.t += 8000; const c = g.s.round.current; g.resolve('illegal');
  g.env.t += 60000; g.do('ReopenTurn', { turnId }); assert.equal(g.s.phase, 'paused'); g.do('ResumeTurn', { turnId });
  assert.equal(g.s.round.current, c); assert.equal(g.s.turn.deadline - g.env.t, 22000);
  g.expire(); assert.equal(g.raw('ReopenTurn', { turnId }).error, 'CANNOT_REOPEN');
});
test('correcting the previous turn, only until the next one starts', () => {
  const g = ready(); g.start(); const turnId = g.s.turn.id; g.resolve('correct'); const last = g.s.round.current; g.expire(); const before = JSON.parse(JSON.stringify(g.s)); g.confirm();
  g.do('ReopenReview'); assert.deepEqual({ ...g.s, version: 0 }, { ...before, version: 0 }); assert.equal(g.raw('ReopenReview').error, 'NOTHING_TO_UNDO');
  g.do('GrantProvisionalScore', { turnId, cardId: last }); g.confirm(); assert.equal(E.standings(g.s)[0].total, 2); assert.equal(E.activeTeam(g.s).id, 't1'); assert.equal(g.s.teams[0].next, 1);
  g.start(); assert.equal(g.raw('ReopenReview').error, 'NOTHING_TO_UNDO');
});
test('random games preserve the invariants', () => {
  for (let seed = 1; seed <= 150; seed++) {
    const env = makeEnv(seed); const pick = (a) => a[env.randInt(a.length)];
    const g = ready({ env, sizes: pick([[2, 2], [3, 2], [2, 2, 2], [4, 3, 5], [2, 2, 2, 2, 2, 2]]), N: 20 + env.randInt(20), startTeam: 'random' });
    let steps = 0;
    while (g.s.phase !== 'finished') {
      assert.ok(++steps < 5000);
      const p = g.s.phase;
      if (g.s.undo && env.rnd() < 0.1) g.do('ReopenReview');
      else if (p === 'handoff') g.start();
      else if (p === 'paused') { env.t += 9999; g.do('ResumeTurn', { turnId: g.s.turn.id }); }
      else if (p === 'turn') {
        env.t += env.randInt(6000); const x = env.rnd();
        if (x > 0.95) g.raw('PauseTurn', { turnId: g.s.turn.id });
        else if (x < 0.03) g.do('RecoverInterruptedTurn');
        else if (env.t >= g.s.turn.deadline && x < 0.5) g.do('ExpireTurn', { turnId: g.s.turn.id });
        else g.resolve(x < 0.75 ? 'correct' : pick(['passed', 'wrong', 'illegal', 'glupost']));
      } else if (p === 'turnReview') {
        const h = E.turnHits(g.s); if (h.length && env.rnd() < 0.15) g.do('RevokeProvisionalScore', { turnId: g.s.turn.id, cardId: pick(h).cardId });
        const d = E.turnAttempts(g.s).filter((a) => a.outcome !== 'correct'); if (d.length && env.rnd() < 0.3) g.do('GrantProvisionalScore', { turnId: g.s.turn.id, cardId: pick(d).cardId });
        if (E.canReopen(g.s) && env.rnd() < 0.3) g.do('ReopenTurn', { turnId: g.s.turn.id }); else g.confirm();
      } else if (p === 'roundReview') g.do('ContinueRoundTransition', { carryRemainingTime: !!g.s.carry && env.rnd() < 0.5 });
    }
  }
});
test('built-in packs: enough terms, no duplicates, short texts', () => {
  const [mix, fam, poz] = builtinPacks;
  assert.ok(mix.cards.length >= 300, `mix ${mix.cards.length}`); assert.ok(fam.cards.length >= 104, `fam ${fam.cards.length}`); assert.ok(poz.cards.length >= 300, `poz ${poz.cards.length}`);
  for (const p of [[mix], [fam], [mix, fam], [poz]]) {
    const pool = K.buildPool(p); const kept = new Set(pool.map((c) => c.id));
    assert.deepEqual(p.flatMap((x) => x.cards).filter((c) => !kept.has(c.id)).map((c) => c.text), []);
  }
  assert.ok(K.buildPool([mix], { maxDifficulty: 2 }).length >= 104);
  for (const c of [...mix.cards, ...fam.cards, ...poz.cards]) { assert.ok(c.text.length <= 40 && c.text === c.text.trim() && [1, 2, 3].includes(c.difficulty), c.text); }
});
test('custom input and import', () => {
  const r = K.parseLines('Čaj\n  čaj \n\nCaj\r\n***\n' + 'x'.repeat(61) + '\nKava | kavica, espreso | Hot drink');
  assert.deepEqual(r.cards.map((c) => c.text), ['Čaj', 'Caj', 'Kava']); assert.equal(r.duplicates.length, 1); assert.equal(r.similar.length, 1); assert.equal(r.invalid.length, 2);
  assert.deepEqual(r.cards[2].aliases, ['kavica', 'espreso']); assert.equal(r.cards[2].explanation, 'Hot drink');
  const j = K.parseImport('{"name":"Moj","cards":["A1",{"text":"B2","privateExplanation":"opis"},5]}', 'x.json');
  assert.equal(j.text, 'A1\nB2 |  | opis'); assert.equal(K.parseLines(j.text).cards[1].explanation, 'opis');
  assert.throws(() => K.parseImport('{', 'x.json')); assert.throws(() => K.parseImport('{"a":1}', 'x.json'));
  let n = 0; const id = () => `n${++n}`;
  const a = K.makeCustomPack({ name: 'P', cards: r.cards, id }); const b = K.makeCustomPack({ previous: a, name: 'P', cards: r.cards.slice(1), id });
  assert.equal(b.version, 2); assert.equal(b.cards[0].id, a.cards[1].id);
});
