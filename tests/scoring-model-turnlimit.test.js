const { test } = require('node:test');
const assert = require('node:assert/strict');
const S = require('../scoring-model.js');

// The turn limit in the scoring model (docs/superpowers/specs/2026-12-20-turn-limit-design.md).

const T = (n, m) => ({ n, m }), MISS = T(0, 0);
const make = (game, limit, bestOf) => S.create({ format: S.formatFor({ game, bestOf: bestOf || 3, turnLimit: limit }), names: { a: 'Josh', b: 'Sam' }, now: () => 1 });
// ten turns each: a leaves aLeft, b leaves bLeft (9 x 45, then the rest)
function tenEach(m, aLeft, bLeft) {
  for (let i = 0; i < 10; i++) {
    m.total(i === 9 ? 501 - 405 - aLeft : 45);
    m.total(i === 9 ? 501 - 405 - bLeft : 45);
  }
}

test('formatFor passes the limit for 501, cricket and choice', () => {
  assert.equal(S.formatFor({ game: '501', bestOf: 3, turnLimit: 20 }).turnLimit, 20);
  assert.equal(S.formatFor({ game: 'cricket', bestOf: 3, turnLimit: 15 }).turnLimit, 15);
  assert.equal(S.formatFor({ game: 'choice', bestOf: 3, turnLimit: 25 }).turnLimit, 25);
  assert.equal(S.formatFor({ game: '501', bestOf: 3, turnLimit: 0 }).turnLimit, undefined);
  assert.equal(S.formatFor({ game: '501', bestOf: 3 }).turnLimit, undefined);
});

test('view shows turn N of L and the extra turn', () => {
  const m = make('501', 10); m.bull('a');
  assert.deepEqual(m.view().limit, { turn: 1, of: 10, extra: false });
  assert.equal(m.view().turnLimit, 10);
  tenEach(m, 40, 40);
  assert.deepEqual(m.view().limit, { turn: 11, of: 10, extra: true });
  const free = make('501', 0); free.bull('a');
  assert.equal(free.view().limit, null);
  assert.equal(free.view().turnLimit, 0);
});

test('tieBull picks the leg winner', () => {
  const m = make('501', 10); m.bull('a');
  tenEach(m, 2, 2); m.bust(); m.bust();
  assert.equal(m.view().ask, 'tieBull');
  assert.deepEqual(m.view().tieBull, { leg: 0 });
  assert.equal(m.tieBull('x').ok, false);
  assert.equal(m.tieBull('b').ok, true);
  assert.equal(m.view().legsWon.b, 1);
  assert.equal(m.view().legs[0].endedBy, 'bull');
  assert.equal(m.tieBull('a').ok, false);   // nothing asked now
});

test('undo takes back a tie-bull pick before any later turn', () => {
  const m = make('501', 10); m.bull('a');
  tenEach(m, 2, 2); m.bust(); m.bust(); m.tieBull('a');
  assert.equal(m.view().legsWon.a, 1);
  m.undo();
  assert.equal(m.view().ask, 'tieBull');
  assert.equal(m.view().legsWon.a, 0);
});

test('undo of the last regulation turn reopens a leg won on the limit', () => {
  const m = make('501', 10); m.bull('a');
  tenEach(m, 40, 72);
  assert.equal(m.view().legsWon.a, 1);
  m.undo();
  assert.equal(m.view().legsWon.a, 0);
  assert.equal(m.view().ask, 'turn');
  assert.equal(m.view().throwing, 'b');
  assert.deepEqual(m.view().limit, { turn: 10, of: 10, extra: false });
});

test('editing a turn so the other player leads at the limit is refused', () => {
  const m = make('501', 10); m.bull('a');
  tenEach(m, 40, 72);
  m.total(60);   // leg 2 under way
  const firstA = m.legTurns(0)[0].a.turnId;
  assert.equal(m.editTurn(firstA, { score: 0 }).ok, false);   // a would be left on 85, behind b
});

test('legs show endedBy and the score at the end', () => {
  const m = make('501', 10); m.bull('a');
  tenEach(m, 40, 72);
  const l = m.view().legs[0];
  assert.equal(l.endedBy, 'limit');
  assert.equal(l.leftAtEnd, 40);
  assert.equal(l.pointsAtEnd, null);
  const c = make('cricket', 10); c.bull('a');
  c.darts([T(20, 3), T(20, 2), MISS]); c.darts([MISS, MISS, MISS]);
  for (let i = 0; i < 9; i++) { c.darts([MISS, MISS, MISS]); c.darts([MISS, MISS, MISS]); }
  const cl = c.view().legs[0];
  assert.equal(cl.endedBy, 'limit');
  assert.equal(cl.pointsAtEnd, 40);
  assert.equal(cl.leftAtEnd, null);
});

// Final review I-2: a tie-bull pick is taken back once the next leg is back to no turns, never left to decide later.
test('undo after the next leg started still takes back the tie-bull pick', () => {
  const m = make('501', 10, 3); m.bull('a');
  tenEach(m, 2, 2); m.bust(); m.bust(); m.tieBull('b');
  assert.equal(m.view().legsWon.b, 1);
  m.total(60);                 // leg 2 under way
  m.undo();                    // takes back the 60
  m.undo();                    // the tie-bull pick of leg 1, before leg 1's turns
  assert.equal(m.view().ask, 'tieBull');
  assert.equal(m.view().legsWon.b, 0);
  m.undo();                    // now Sam's extra turn
  assert.equal(m.view().ask, 'turn');
  m.bust();                    // re-keyed: level again, so the bull is asked, not decided by an old pick
  assert.equal(m.view().ask, 'tieBull');
});

// Final review I-3: an edit on the result screen that would hand the match to the other player is refused.
test('editing a turn of the final leg so the other player leads at the limit is refused', () => {
  const m = make('501', 10, 1); m.bull('a');
  tenEach(m, 40, 72);
  assert.equal(m.view().winner, 'a');
  const firstA = m.legTurns(0)[0].a.turnId;
  assert.equal(m.editTurn(firstA, { score: 0 }).ok, false);
  assert.equal(m.view().winner, 'a');
});
