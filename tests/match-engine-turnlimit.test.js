const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../match-engine.js');

// Turn limit per leg (docs/superpowers/specs/2026-12-20-turn-limit-design.md): at the limit the lower 501 score / more
// Cricket points (then marks) wins; level: one extra turn each; still level: a bull throw decides the leg.

const F = (o) => M.normalizeFormat(Object.assign({ game: 'x01', start: 501, inRule: 'SI', bestOf: 3, bullFirst: 'first', decider: 'alternate' }, o));
const P = { a: ['A'], b: ['B'] };
const T = (n, m) => ({ n, m }), MISS = T(0, 0);

function Log() {
  const evs = []; let tid = 0;
  const api = {
    evs,
    add(e) { evs.push(Object.assign({ seq: evs.length + 1 }, e, e.type === 'turn' ? { id: 't' + (++tid) } : {})); return api; },
    bull(leg, winner) { return api.add({ type: 'bull', leg, winner }); },
    total(leg, side, score, extra) { return api.add(Object.assign({ type: 'turn', leg, side, player: P[side][0], mode: 'total', score }, extra)); },
    bust(leg, side) { return api.add({ type: 'turn', leg, side, player: P[side][0], mode: 'total', score: 0, bust: true }); },
    darts(leg, side, darts) { return api.add({ type: 'turn', leg, side, player: P[side][0], mode: 'darts', darts }); },
    // alternate turns a, b, a, b ... from two score lists (a starts)
    pairs(leg, as, bs) { for (let i = 0; i < Math.max(as.length, bs.length); i++) { if (i < as.length) api.total(leg, 'a', as[i]); if (i < bs.length) api.total(leg, 'b', bs[i]); } return api; }
  };
  return api;
}
const sum = (l) => l.reduce((s, x) => s + x, 0);
// ten turns that leave `left` from 501
function tenTo(left) { const l = Array(9).fill(45); l.push(501 - left - sum(l)); return l; }

test('normalizeFormat keeps 10/15/20/25 and drops anything else', () => {
  assert.equal(F({ turnLimit: 20 }).turnLimit, 20);
  assert.equal(F({ turnLimit: '15' }).turnLimit, 15);
  for (const bad of [7, '20x', -5, undefined, 0, 30]) assert.equal(F({ turnLimit: bad }).turnLimit, 0, String(bad));
});

test('no limit: replays exactly as before', () => {
  const log = Log().bull(0, 'a').pairs(0, Array(12).fill(26), Array(12).fill(26));
  const st = M.replay(F({}), P, log.evs);
  assert.equal(st.legs[0].winner, null);
  assert.equal(st.next.ask, 'turn');
  assert.equal(st.next.limit, 0);
  assert.equal(st.next.extra, false);
});

test('501: lower remaining wins after both have thrown their last turn', () => {
  const log = Log().bull(0, 'a').pairs(0, tenTo(40), tenTo(72));
  const st = M.replay(F({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, 'a');
  assert.equal(st.legs[0].endedBy, 'limit');
  assert.equal(st.legs[0].finishDart, null);
  assert.equal(st.legsWon.a, 1);
});

test('501: the second thrower always answers', () => {
  const as = tenTo(40), bs = tenTo(72).slice(0, 9);
  const st = M.replay(F({ turnLimit: 10 }), P, Log().bull(0, 'a').pairs(0, as, bs).evs);
  assert.equal(st.legs[0].winner, null);
  assert.deepEqual([st.next.ask, st.next.side, st.next.turn, st.next.limit, st.next.extra], ['turn', 'b', 10, 10, false]);
});

test('a checkout on the last turn ends the leg at once', () => {
  const as = Array(9).fill(45); const b9 = Array(9).fill(26);
  const log = Log().bull(0, 'a').pairs(0, as, b9);
  log.total(0, 'a', 96, { finishDart: 3 });   // 501 - 405 = 96, checked out on turn 10
  const st = M.replay(F({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, 'a');
  assert.equal(st.legs[0].endedBy, 'checkout');
  assert.equal(st.legs[0].turns.filter((t) => t.side === 'b').length, 9);
});

test('level at the limit: one extra turn each, then judged', () => {
  const log = Log().bull(0, 'a').pairs(0, tenTo(40), tenTo(40));
  let st = M.replay(F({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, null);
  assert.deepEqual([st.next.side, st.next.turn, st.next.extra], ['a', 11, true]);
  log.total(0, 'a', 20).total(0, 'b', 0);
  st = M.replay(F({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, 'a');
  assert.equal(st.legs[0].endedBy, 'limit');
});

test('still level after the extra turn: tie bull decides', () => {
  const log = Log().bull(0, 'a').pairs(0, tenTo(2), tenTo(2)).bust(0, 'a').bust(0, 'b');
  let st = M.replay(F({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, null);
  assert.deepEqual(st.next, Object.assign({}, st.next, { ask: 'tieBull', leg: 0 }));
  log.add({ type: 'tieBull', leg: 0, winner: 'b' });
  st = M.replay(F({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, 'b');
  assert.equal(st.legs[0].endedBy, 'bull');
  assert.equal(st.legsWon.b, 1);
});

test('a 12th turn is never asked: turns after the decision are flagged', () => {
  const log = Log().bull(0, 'a').pairs(0, tenTo(40), tenTo(72)).total(0, 'a', 0);
  const st = M.replay(F({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, 'a');
  assert.ok(st.flags.some((f) => f.code === 'after_win'));
});

test('cricket: more points wins; level points, more marks', () => {
  const C = (o) => F(Object.assign({ game: 'cricket' }, o));
  // a scores 20s after closing them; b only marks
  let log = Log().bull(0, 'a');
  log.darts(0, 'a', [T(20, 3), T(20, 2), MISS]).darts(0, 'b', [T(19, 1), MISS, MISS]);
  log.darts(0, 'a', [MISS, MISS, MISS]).darts(0, 'b', [T(18, 1), MISS, MISS]);
  let st = M.replay(C({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, null);   // only 2 turns each
  for (let i = 0; i < 8; i++) log.darts(0, 'a', [MISS, MISS, MISS]).darts(0, 'b', [MISS, MISS, MISS]);
  st = M.replay(C({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, 'a');
  assert.equal(st.legs[0].endedBy, 'limit');
  // no points either side: more marks wins (b 3 marks, a 1)
  log = Log().bull(0, 'a');
  log.darts(0, 'a', [T(20, 1), MISS, MISS]).darts(0, 'b', [T(19, 3), MISS, MISS]);
  for (let i = 0; i < 9; i++) log.darts(0, 'a', [MISS, MISS, MISS]).darts(0, 'b', [MISS, MISS, MISS]);
  st = M.replay(C({ turnLimit: 10 }), P, log.evs);
  assert.equal(st.legs[0].winner, 'b');
});

test('choice decider under a limit asks the tie bull for that leg', () => {
  const f = M.normalizeFormat({ game: 'mixed', start: 501, inRule: 'SI', pattern: ['x01', 'cricket'], bestOf: 3, bullFirst: 'first', decider: 'choice', turnLimit: 10 });
  const log = Log().bull(0, 'a').pairs(0, tenTo(40), tenTo(72));            // leg 1 (501) to a on the limit
  for (let i = 0; i < 10; i++) log.darts(1, 'b', [MISS, MISS, MISS]).darts(1, 'a', i === 0 ? [T(20, 1), MISS, MISS] : [MISS, MISS, MISS]);
  let st = M.replay(f, P, log.evs);
  assert.equal(st.legs[1].winner, 'a');
  assert.equal(st.winner, 'a');
  // now a decider: b wins leg 2 instead
  const log2 = Log().bull(0, 'a').pairs(0, tenTo(40), tenTo(72));
  for (let i = 0; i < 10; i++) log2.darts(1, 'b', i === 0 ? [T(20, 1), MISS, MISS] : [MISS, MISS, MISS]).darts(1, 'a', [MISS, MISS, MISS]);
  log2.bull(2, 'a').add({ type: 'choice', leg: 2, pick: 'game', game: 'x01' });   // b starts leg 3
  for (let i = 0; i < 10; i++) log2.total(2, 'b', i === 9 ? 94 : 45).total(2, 'a', i === 9 ? 94 : 45);
  log2.bust(2, 'b').bust(2, 'a');
  st = M.replay(f, P, log2.evs);
  assert.equal(st.legs[1].winner, 'b');
  assert.equal(st.next.ask, 'tieBull');
  assert.equal(st.next.leg, 2);
});

test('legsWon counts limit and bull legs in the stats', () => {
  const st = M.replay(F({ turnLimit: 10 }), P, Log().bull(0, 'a').pairs(0, tenTo(40), tenTo(72)).evs);
  assert.equal(M.stats(st).bySide.a.legsWon, 1);
});

test('player stats: a leg won on the limit counts as won but not as best leg', () => {
  const PS = require('../player-stats.js');
  const g = PS.gameStats(F({ turnLimit: 10 }), P, Log().bull(0, 'a').pairs(0, tenTo(40), tenTo(72)).evs, 'A');
  const x = g ? g.x01 : null;
  assert.ok(x, 'gameStats x01');
  assert.equal(x.legsWon, 1);
  assert.equal(x.bestLegDarts, null);
});
