/* Domain core: pure, with no DOM, clock or storage.
 * State is plain JSON. Every change goes through apply(state, cmd, env) and returns a NEW state.
 * env = { now(): monotonic ms, utc(): ms, randInt(n): 0..n-1, id(): string }
 */
(function (root) {
  'use strict';

  const SCHEMA = 1;
  const RULESET = '1.0';
  const LIMITS = {
    minPlayers: 4, maxPlayers: 12, minTeams: 2, maxTeams: 6, minTeamSize: 2,
    minDeck: 20, maxDeck: 80, minTurnSec: 15, maxTurnSec: 90,
    discards: 2, rounds: 3, minCarryMs: 1000,
  };

  function shuffle(list, env) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = env.randInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------- Setup ---------- */

  function requiredCards(deckSize, playerCount) {
    return deckSize + LIMITS.discards * playerCount;
  }

  /** Returns a list of problems; an empty list means the game may start. */
  function validateSetup(config, teams, poolSize) {
    const errors = [];
    const players = teams.flatMap((t) => t.players);
    const intIn = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
    if (!intIn(config.deckSize, LIMITS.minDeck, LIMITS.maxDeck)) errors.push({ code: 'DECK_SIZE' });
    if (!intIn(config.turnMs, LIMITS.minTurnSec * 1000, LIMITS.maxTurnSec * 1000)) errors.push({ code: 'TURN_TIME' });
    if (!intIn(teams.length, LIMITS.minTeams, LIMITS.maxTeams)) errors.push({ code: 'TEAM_COUNT' });
    if (players.length < LIMITS.minPlayers) errors.push({ code: 'TOO_FEW_PLAYERS', missing: LIMITS.minPlayers - players.length });
    if (players.length > LIMITS.maxPlayers) errors.push({ code: 'TOO_MANY_PLAYERS' });
    for (const t of teams) if (t.players.length < LIMITS.minTeamSize) errors.push({ code: 'TEAM_TOO_SMALL', team: t.name });
    const dup = (names) => {
      const seen = new Set();
      return names.find((n) => { const k = n.trim().toLocaleLowerCase('hr'); if (seen.has(k)) return true; seen.add(k); return false; });
    };
    const dupPlayer = dup(players.map((p) => p.name));
    if (dupPlayer !== undefined) errors.push({ code: 'DUPLICATE_PLAYER', name: dupPlayer });
    const dupTeam = dup(teams.map((t) => t.name));
    if (dupTeam !== undefined) errors.push({ code: 'DUPLICATE_TEAM', name: dupTeam });
    const need = requiredCards(config.deckSize, players.length);
    if (poolSize < need) errors.push({ code: 'NOT_ENOUGH_CARDS', missing: need - poolSize, maxDeck: poolSize - LIMITS.discards * players.length });
    return errors;
  }

  function createGame({ config, teams, cards, startTeam = 'random' }, env) {
    const errors = validateSetup(config, teams, cards.length);
    if (errors.length) return { ok: false, error: 'INVALID_SETUP', errors };

    const players = teams.flatMap((t) => t.players.map((p) => ({ id: p.id, name: p.name, teamId: t.id })));
    const P = players.length;
    const N = config.deckSize;
    const picked = shuffle(cards, env).slice(0, requiredCards(N, P));

    // q/r split: r random players get one extra card.
    const q = Math.floor(N / P);
    const extra = new Set(shuffle(players.map((p) => p.id), env).slice(0, N % P));
    let at = 0;
    const assignments = players.map((p) => {
      const count = q + LIMITS.discards + (extra.has(p.id) ? 1 : 0);
      const cardIds = picked.slice(at, at + count).map((c) => c.id);
      at += count;
      return { playerId: p.id, cardIds, discarded: [], confirmed: false };
    });

    const fixed = teams.findIndex((t) => t.id === startTeam);
    const state = {
      schema: SCHEMA, ruleset: RULESET, id: env.id(), version: 1, createdAtUtc: env.utc(),
      phase: 'selection',
      config: { ...config, discards: LIMITS.discards },
      players,
      teams: teams.map((t) => ({ id: t.id, name: t.name, colorKey: t.colorKey, memberIds: t.players.map((p) => p.id), next: 0 })),
      cards: Object.fromEntries(picked.map((c) => [c.id, {
        id: c.id, text: c.text, aliases: c.aliases || [], category: c.category || '', difficulty: c.difficulty || 1,
        packId: c.packId, packVersion: c.packVersion || 1, explanation: c.explanation || '',
      }])),
      assignments,
      pool: [],
      round: null,
      activeTeam: fixed >= 0 ? fixed : env.randInt(teams.length),
      carry: null,
      turn: null,
      scores: [],
      attempts: [],
      turnCount: 0,
      dryTurns: 0,
      stalled: false,
      undo: null,
    };
    return { ok: true, state };
  }

  /* ---------- Queries ---------- */

  const isLive = (e) => e.status !== 'revoked';
  const roundScores = (s, no = s.round.no) => s.scores.filter((e) => e.round === no && isLive(e));
  const isRoundCleared = (s) => roundScores(s).length === s.pool.length;
  const activeTeam = (s) => s.teams[s.activeTeam];
  const playerById = (s, id) => s.players.find((p) => p.id === id);
  const activePlayer = (s) => { const t = activeTeam(s); return playerById(s, t.memberIds[t.next]); };
  const nextSelection = (s) => s.assignments.find((a) => !a.confirmed) || null;
  const nextTurnMs = (s) => (s.carry ? s.carry.ms : s.config.turnMs);
  const turnHits = (s) => s.scores.filter((e) => s.turn && e.turnId === s.turn.id && isLive(e));
  const remainingInRound = (s) => s.pool.length - roundScores(s).length;

  const turnAttempts = (s) => s.attempts.filter((a) => a.turnId === s.turn.id);

  /** The term on which time ran out, until it is credited. */
  function lastUnresolved(s) {
    if (s.phase !== 'turnReview' || !['timeout', 'interrupted'].includes(s.turn.endReason)) return null;
    const last = turnAttempts(s).pop();
    return last && last.outcome !== 'correct' ? last.cardId : null;
  }
  /** A turn ended by an illegal-clue tap may continue if that card has not been corrected since. */
  const canReopen = (s) => s.phase === 'turnReview' && s.turn.endReason === 'illegal' && s.turn.remainingMs > 0 && turnAttempts(s).pop().outcome === 'illegal';

  /** Scores are always computed from the log, never from separate counters. */
  function standings(s) {
    const rows = s.teams.map((t) => {
      const rounds = [1, 2, 3].map((r) => s.scores.filter((e) => e.teamId === t.id && e.round === r && isLive(e)).length);
      return { team: t, rounds, total: rounds[0] + rounds[1] + rounds[2] };
    });
    rows.sort((a, b) => b.total - a.total);
    rows.forEach((r) => { r.place = 1 + rows.filter((x) => x.total > r.total).length; });
    return rows;
  }
  const winners = (s) => (s.phase === 'finished' ? standings(s).filter((r) => r.place === 1) : []);

  /* ---------- Internal transitions ---------- */

  function beginRound(s, no, env) {
    s.round = { no, available: shuffle(s.pool, env), current: null, deferred: [] };
  }

  function reveal(s, env) {
    s.round.current = s.round.available.shift();
    s.attempts.push({ turnId: s.turn.id, cardId: s.round.current, revealedAtUtc: env.utc(), resolvedAtUtc: null, outcome: 'pending' });
  }

  function closeCurrent(s, outcome, env) {
    const a = s.attempts[s.attempts.length - 1];
    a.outcome = outcome;
    a.resolvedAtUtc = env.utc();
    s.round.current = null;
  }

  function deferCurrent(s, reason, env) {
    s.round.deferred.push({ cardId: s.round.current, reason });
    closeCurrent(s, reason, env);
  }

  function finishTurn(s, reason, remainingMs, env) {
    if (s.round.current !== null) deferCurrent(s, 'timeout', env);
    s.turn.endReason = reason;
    s.turn.remainingMs = Math.max(0, remainingMs);
    s.phase = 'turnReview';
  }

  function rotateAndAdvance(s) {
    const t = activeTeam(s);
    t.next = (t.next + 1) % t.memberIds.length;
    s.activeTeam = (s.activeTeam + 1) % s.teams.length;
    s.carry = null;
  }

  /* ---------- Commands ----------
   * Return value: undefined = accepted, string = rejected with no change,
   * { code } = command rejected, but the state still changed (expiry).
   */
  const OUTCOMES = { 1: ['correct', 'illegal'], 2: ['correct', 'passed', 'wrong', 'illegal'], 3: ['correct', 'passed', 'wrong', 'illegal'] };

  const handlers = {
    ConfirmCardSelection(s, { playerId, discardedCardIds }, env) {
      if (s.phase !== 'selection') return 'BAD_STATE';
      const a = nextSelection(s);
      if (!a || a.playerId !== playerId) return 'WRONG_PLAYER';
      const ids = new Set(discardedCardIds);
      if (ids.size !== LIMITS.discards || discardedCardIds.length !== LIMITS.discards) return 'BAD_DISCARD_COUNT';
      if (![...ids].every((id) => a.cardIds.includes(id))) return 'FOREIGN_CARD';
      a.discarded = [...ids];
      a.confirmed = true;
      if (!nextSelection(s)) {
        s.pool = shuffle(s.assignments.flatMap((x) => x.cardIds.filter((id) => !x.discarded.includes(id))), env);
        beginRound(s, 1, env);
        s.phase = 'handoff';
      }
    },

    StartTurn(s, { expectedTeamId, expectedPlayerId }, env) {
      if (s.phase !== 'handoff') return 'BAD_STATE';
      const team = activeTeam(s);
      const player = activePlayer(s);
      if (team.id !== expectedTeamId || player.id !== expectedPlayerId) return 'WRONG_PLAYER';
      const durationMs = nextTurnMs(s);
      const now = env.now();
      const utc = env.utc();
      s.turn = {
        id: env.id(), round: s.round.no, teamId: team.id, playerId: player.id, durationMs,
        deadline: now + durationMs, startedAtUtc: utc, deadlineUtc: utc + durationMs,
        endReason: null, remainingMs: 0, pausedMs: 0, pauses: 0, continuationOf: s.carry ? s.carry.turnId : null, actionIds: [],
      };
      s.turnCount += 1;
      s.carry = null;
      s.stalled = false;
      s.undo = null;
      s.phase = 'turn';
      reveal(s, env);
    },

    ResolveCard(s, { turnId, cardId, outcome, actionId }, env, now) {
      if (s.phase !== 'turn') return 'BAD_STATE';
      if (turnId !== s.turn.id) return 'STALE_TURN';
      if (cardId !== s.round.current) return 'STALE_CARD';
      if (!actionId || s.turn.actionIds.includes(actionId)) return 'DUPLICATE_ACTION';
      if (now >= s.turn.deadline) { finishTurn(s, 'timeout', 0, env); return { code: 'TIME_EXPIRED' }; }
      if (!OUTCOMES[s.round.no].includes(outcome)) return 'OUTCOME_NOT_ALLOWED';
      s.turn.actionIds.push(actionId);

      if (outcome === 'correct') {
        s.scores.push({ round: s.round.no, cardId, teamId: s.turn.teamId, playerId: s.turn.playerId, turnId, status: 'provisional' });
        closeCurrent(s, 'correct', env);
      } else {
        deferCurrent(s, outcome, env);
      }

      if (s.round.no === 1 && outcome === 'illegal') finishTurn(s, 'illegal', s.turn.deadline - now, env);
      else if (isRoundCleared(s)) finishTurn(s, 'cleared', s.turn.deadline - now, env);
      else if (!s.round.available.length) finishTurn(s, 'exhausted', s.turn.deadline - now, env);
      else reveal(s, env);
    },

    ExpireTurn(s, { turnId }, env, now) {
      if (s.phase !== 'turn') return 'BAD_STATE';
      if (turnId !== s.turn.id) return 'STALE_TURN';
      if (now < s.turn.deadline) return 'NOT_EXPIRED';
      finishTurn(s, 'timeout', 0, env);
    },

    PauseTurn(s, { turnId }, env, now) {
      if (s.phase !== 'turn') return 'BAD_STATE';
      if (turnId !== s.turn.id) return 'STALE_TURN';
      if (now >= s.turn.deadline) { finishTurn(s, 'timeout', 0, env); return { code: 'TIME_EXPIRED' }; }
      s.turn.pausedMs = s.turn.deadline - now;
      s.turn.pauses = (s.turn.pauses || 0) + 1;
      s.phase = 'paused';
    },

    ResumeTurn(s, { turnId }, env, now) {
      if (s.phase !== 'paused') return 'BAD_STATE';
      if (turnId !== s.turn.id) return 'STALE_TURN';
      s.turn.deadline = now + s.turn.pausedMs;
      s.turn.deadlineUtc = env.utc() + s.turn.pausedMs;
      s.turn.pausedMs = 0;
      s.phase = 'turn';
    },

    /** Accidental illegal-clue tap in round 1: same card and remaining time, via the pause screen. */
    ReopenTurn(s, { turnId }) {
      if (s.phase !== 'turnReview') return 'BAD_STATE';
      if (turnId !== s.turn.id) return 'STALE_TURN';
      if (!canReopen(s)) return 'CANNOT_REOPEN';
      const last = s.attempts[s.attempts.length - 1];
      last.outcome = 'pending';
      last.resolvedAtUtc = null;
      s.round.deferred = s.round.deferred.filter((d) => d.cardId !== last.cardId);
      s.round.current = last.cardId;
      s.turn.pausedMs = s.turn.remainingMs;
      s.turn.remainingMs = 0;
      s.turn.endReason = null;
      s.phase = 'paused';
    },

    /** After the process was killed: the turn ends with the last saved decisions. */
    RecoverInterruptedTurn(s, _cmd, env) {
      if (s.phase !== 'turn') return 'BAD_STATE';
      finishTurn(s, 'interrupted', 0, env);
    },

    RevokeProvisionalScore(s, { turnId, cardId }) {
      if (s.phase !== 'turnReview') return 'BAD_STATE';
      if (turnId !== s.turn.id) return 'STALE_TURN';
      const e = s.scores.find((x) => x.turnId === turnId && x.cardId === cardId && x.status === 'provisional');
      if (!e) return 'NO_SUCH_SCORE';
      e.status = 'revoked';
      s.round.deferred.push({ cardId, reason: 'revoked' });
      const a = s.attempts.find((x) => x.turnId === turnId && x.cardId === cardId && x.outcome === 'correct');
      if (a) a.outcome = 'revoked';
    },

    /** The opposite of revoking: credits a card shown in this turn after the fact. */
    GrantProvisionalScore(s, { turnId, cardId }) {
      if (s.phase !== 'turnReview') return 'BAD_STATE';
      if (turnId !== s.turn.id) return 'STALE_TURN';
      const a = turnAttempts(s).find((x) => x.cardId === cardId);
      if (!a || !s.round.deferred.some((d) => d.cardId === cardId)) return 'NO_SUCH_CARD';
      s.round.deferred = s.round.deferred.filter((d) => d.cardId !== cardId);
      s.scores.push({ round: s.round.no, cardId, teamId: s.turn.teamId, playerId: s.turn.playerId, turnId, status: 'provisional' });
      a.outcome = 'correct';
    },

    /** Reopens the review of the last confirmed turn; only possible until the next turn starts. */
    ReopenReview(s) {
      if (!s.undo || !['handoff', 'roundReview', 'finished'].includes(s.phase)) return 'NOTHING_TO_UNDO';
      Object.assign(s, s.undo);
      s.undo = null;
    },

    ConfirmTurn(s, { turnId }, env) {
      if (s.phase !== 'turnReview') return 'BAD_STATE';
      if (turnId !== s.turn.id) return 'STALE_TURN';
      const { phase, activeTeam: team, teams, round, carry, turn, scores, attempts, dryTurns, stalled } = s;
      s.undo = JSON.parse(JSON.stringify({ phase, activeTeam: team, teams, round, carry, turn, scores, attempts, dryTurns, stalled }));
      const hits = turnHits(s);
      hits.forEach((e) => { e.status = 'confirmed'; });

      // A carry-over is part of the same regular turn that just scored, so on its own it is not "dry".
      if (hits.length || s.turn.continuationOf) s.dryTurns = 0;
      else s.dryTurns += 1;

      if (isRoundCleared(s)) {
        if (s.round.no === LIMITS.rounds) { s.phase = 'finished'; return; }
        s.carry = s.turn.remainingMs >= LIMITS.minCarryMs ? { ms: s.turn.remainingMs, turnId: s.turn.id } : null;
        s.phase = 'roundReview';
        return;
      }
      s.round.available = shuffle([...s.round.available, ...s.round.deferred.map((d) => d.cardId)], env);
      s.round.deferred = [];
      rotateAndAdvance(s);
      s.stalled = s.dryTurns > 0 && s.dryTurns % s.teams.length === 0;
      s.phase = 'handoff';
    },

    ContinueRoundTransition(s, { carryRemainingTime }, env) {
      if (s.phase !== 'roundReview') return 'BAD_STATE';
      if (carryRemainingTime && !s.carry) return 'NO_CARRY';
      if (!carryRemainingTime) rotateAndAdvance(s);
      beginRound(s, s.round.no + 1, env);
      s.phase = 'handoff';
    },

    DismissStall(s) {
      if (!s.stalled) return 'BAD_STATE';
      s.stalled = false;
    },

    AbortGame(s) {
      if (['finished', 'aborted', 'turn'].includes(s.phase)) return 'BAD_STATE';
      s.phase = 'aborted';
    },
  };

  function apply(state, cmd, env) {
    const now = env.now();
    if (cmd.expectedVersion !== undefined && cmd.expectedVersion !== state.version) return { ok: false, error: 'STALE_VERSION', state };
    const handler = Object.prototype.hasOwnProperty.call(handlers, cmd.type) ? handlers[cmd.type] : null;
    if (!handler) return { ok: false, error: 'UNKNOWN_COMMAND', state };
    const s = JSON.parse(JSON.stringify(state));
    const err = handler(s, cmd, env, now);
    if (typeof err === 'string') return { ok: false, error: err, state };
    s.version += 1;
    return err ? { ok: false, error: err.code, state: s } : { ok: true, state: s };
  }

  /** Invariant check; used in tests and when loading a saved game. */
  function checkInvariants(s) {
    const bad = [];
    const must = (cond, msg) => { if (!cond) bad.push(msg); };
    const uniq = (a) => new Set(a).size === a.length;
    const dealt = s.assignments.flatMap((a) => a.cardIds);
    must(uniq(dealt), 'kartica dodijeljena dvaput');
    must(dealt.every((id) => s.cards[id]), 'nepoznata kartica');
    if (s.phase === 'selection') return bad;
    if (s.phase === 'aborted') return bad;
    must(s.pool.length === s.config.deckSize && uniq(s.pool), 'skup nema točno N različitih');
    const live = roundScores(s).map((e) => e.cardId);
    const parts = [...s.round.available, ...(s.round.current === null ? [] : [s.round.current]), ...s.round.deferred.map((d) => d.cardId), ...live];
    must(uniq(parts), 'kartica na dva mjesta');
    must(parts.length === s.pool.length && parts.every((id) => s.pool.includes(id)), 'krug ne pokriva skup');
    must(['turn', 'paused'].includes(s.phase) === (s.round.current !== null), 'trenutačna kartica izvan poteza');
    for (let r = 1; r < s.round.no; r++) must(roundScores(s, r).length === s.pool.length, 'raniji krug nije potpun');
    if (s.phase === 'finished') must(s.scores.filter((e) => e.status === 'confirmed').length === 3 * s.pool.length, 'zbroj nije 3N');
    return bad;
  }

  root.P3 = root.P3 || {};
  root.P3.engine = {
    SCHEMA, LIMITS, shuffle, requiredCards, validateSetup, createGame, apply, checkInvariants,
    standings, winners, activeTeam, activePlayer, playerById, nextSelection, nextTurnMs, turnHits, turnAttempts, lastUnresolved, canReopen, roundScores, remainingInRound,
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
