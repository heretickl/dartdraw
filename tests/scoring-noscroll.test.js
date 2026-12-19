const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parse } = require('./lib/mini-dom');
const S = require('../scoring-model.js');
const D = require('../scoring-screens.js');
const WORDS = require('../scoring_app/i18n/casual.en.js');
const MS = require('../scoring_app/i18n/casual.ms.js');

// No screen scrolls (owner 2026-12-19): a long leg's turns come in pages (Earlier / Later) instead of a list that
// scrolls; on a wide window the turns sit in two columns across the width. The list opens on the page with the latest turn.

const HEADER = { title: 'DARTDRAW', line2: 'CASUAL PLAY', line3: 'BEST OF 3 LEGS • 501 • DOUBLE OUT' };
function longLeg(turns) {
  const m = S.create({ format: S.formatFor({ game: '501', bestOf: 3 }), names: { a: 'Ahmad', b: 'Daniel' }, now: () => 1000 });
  m.bull('a');
  for (let i = 0; i < turns; i++) m.total(5);
  return m;
}
const opts = (m, o) => Object.assign({ words: WORDS, header: HEADER, pill: null, mode: 'total', typed: '', turns: m.legTurns(0) }, o || {});
const draw = (m, popup, o) => parse(D.render(m.view(), opts(m, Object.assign({ popup: popup }, o || {}))));
const turnNums = (d) => d.querySelectorAll('.trow .c.n').map((e) => Number(e.textContent));
const btn = (d, a) => d.querySelector('[data-act="turnsPage"][data-v="' + a + '"]');

test('page size: upright 8 rows, wide 2 columns of 6, phone on its side 2 columns of 4', () => {
  assert.equal(D.turnsPerPage({}), 8);
  assert.equal(D.turnsPerPage({ wide: true }), 12);
  assert.equal(D.turnsPerPage({ wide: true, compactWide: true }), 8);
});

test('a long leg opens on the page with the latest turn, with Earlier and the range', () => {
  const m = longLeg(30);   // 15 turns each
  const d = draw(m, { kind: 'turns', leg: 0 });
  assert.deepEqual(turnNums(d), [8, 9, 10, 11, 12, 13, 14, 15]);
  assert.match(d.querySelector('.tpager').textContent, /Turns 8–15 of 15/);
  assert.ok(btn(d, '0'), 'Earlier goes to page 0');
  assert.ok(d.querySelector('.tpager .later[disabled]'), 'Later is off on the last page');
});

test('Earlier pages back; the first page has Later on and Earlier off', () => {
  const m = longLeg(30);
  const d = draw(m, { kind: 'turns', leg: 0, page: 0 });
  assert.deepEqual(turnNums(d), [1, 2, 3, 4, 5, 6, 7]);
  assert.match(d.querySelector('.tpager').textContent, /Turns 1–7 of 15/);
  assert.ok(d.querySelector('.tpager .earlier[disabled]'));
  assert.ok(btn(d, '1'), 'Later goes to page 1');
});

test('a short leg has no pager', () => {
  const m = longLeg(6);
  const d = draw(m, { kind: 'turns', leg: 0 });
  assert.deepEqual(turnNums(d), [1, 2, 3]);
  assert.ok(!d.querySelector('.tpager'));
});

test('wide: two columns of turns, each with its own player headings, on a 1280 screen', () => {
  const m = longLeg(30);
  const d = draw(m, { kind: 'turns', leg: 0 }, { wide: true });
  const dds = d.querySelector('.dds');
  assert.ok(dds.classList.contains('wide') && dds.classList.contains('turnsv'));
  const cols = d.querySelectorAll('.tcols .tbl');
  assert.equal(cols.length, 2);
  cols.forEach((c) => assert.ok(c.querySelector('.thd .side-a') && c.querySelector('.thd .side-b')));
  assert.deepEqual(turnNums(d), [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
});

test('a phone on its side: the slim header and two columns of 4', () => {
  const m = longLeg(30);
  const d = draw(m, { kind: 'turns', leg: 0 }, { wide: true, compactWide: true });
  assert.ok(d.querySelector('.dds').classList.contains('cw'));
  assert.ok(d.querySelector('.dds-hd.slim'));
  assert.deepEqual(turnNums(d), [8, 9, 10, 11, 12, 13, 14, 15]);
});

test('paging keeps the page through an edit and back; a new leg tab opens on its latest page', () => {
  const m = longLeg(30);
  const root = parse('<div id="r"></div>').querySelector('#r');
  const scr = D.mount(root, m, { words: WORDS, header: HEADER, mode: 'total' });
  scr.act('turns');
  assert.deepEqual(turnNums(root), [8, 9, 10, 11, 12, 13, 14, 15]);
  scr.act('turnsPage', '0');
  assert.deepEqual(turnNums(root), [1, 2, 3, 4, 5, 6, 7]);
  const id = root.querySelector('[data-act="edit"]').getAttribute('data-v');
  scr.act('edit', id);
  scr.act('closeEdit');
  assert.deepEqual(turnNums(root), [1, 2, 3, 4, 5, 6, 7], 'still on page 0 after closing the edit');
  scr.act('turnsLeg', '0');
  assert.deepEqual(turnNums(root), [8, 9, 10, 11, 12, 13, 14, 15]);
});

test('the pager words exist in English and BM', () => {
  for (const w of [WORDS, MS]) for (const k of ['turnsRange', 'earlier', 'later']) assert.ok(w[k], k);
});

// The bull and Choice screens on a wide window: the explanation on the left, the buttons on the right (owner 2026-12-19),
// so they fit a phone on its side; on a phone on its side the slim header sits in the left column.
function choiceMatch() {
  const m = S.create({ format: S.formatFor({ game: 'choice', bestOf: 1, legs: [] }), names: { a: 'Ahmad', b: 'Daniel' }, now: () => 1000 });
  m.bull('a');
  return m;
}
test('opening bull, wide: the bull panel left, who was closest right', () => {
  const m = S.create({ format: S.formatFor({ game: '501', bestOf: 3 }), names: { a: 'Ahmad', b: 'Daniel' }, now: () => 1000 });
  const d = parse(D.render(m.view(), { words: WORDS, header: HEADER, wide: true, compactWide: true }));
  assert.ok(d.querySelector('.dds').classList.contains('wide') && d.querySelector('.dds').classList.contains('cw'));
  assert.ok(d.querySelector('.wl .bullp') && d.querySelector('.wl .dds-hd.slim'));
  assert.ok(d.querySelector('.wr [data-act="bull"][data-v="a"]') && d.querySelector('.wr .again'));
});
test('opening bull, upright: one column as before', () => {
  const m = S.create({ format: S.formatFor({ game: '501', bestOf: 3 }), names: { a: 'Ahmad', b: 'Daniel' }, now: () => 1000 });
  const d = parse(D.render(m.view(), { words: WORDS, header: HEADER }));
  assert.ok(!d.querySelector('.wl') && d.querySelector('.bullp') && d.querySelector('[data-act="bull"]'));
});
test('Choice, wide: the deciding-leg steps left, the picks right', () => {
  const m = choiceMatch();
  assert.equal(m.view().ask, 'choice');
  const d = parse(D.render(m.view(), { words: WORDS, header: HEADER, wide: true }));
  assert.ok(d.querySelector('.dds').classList.contains('wide') && !d.querySelector('.dds').classList.contains('cw'));
  assert.ok(d.querySelector('.wl .decp') && d.querySelector('.wl .steps'));
  assert.ok(d.querySelector('.wr [data-act="cpick"]') && d.querySelector('.wr [data-act="cgame"]') && d.querySelector('.wr [data-act="undo"]'));
});
test('Choice, wide, both picked: the confirm pop-up is still drawn', () => {
  const m = choiceMatch();
  const d = parse(D.render(m.view(), { words: WORDS, header: HEADER, wide: true, choicePick: 'game', choiceGame: 'x01' }));
  assert.ok(d.querySelector('.pop.confirm [data-act="cgo"]'));
});

// The match summary on a wide window: the result cards, the saved line and the buttons on the left, the legs table on
// the right, under the full header with MATCH OVER (owner 2026-12-19).
function finished() {
  const m = S.create({ format: S.formatFor({ game: '501', bestOf: 1 }), names: { a: 'Ahmad', b: 'Daniel' }, now: () => 1000 });
  m.bull('a'); m.total(180); m.total(26); m.total(180); m.total(26); m.total(141); m.finishDart(3);
  return m;
}
test('summary, wide: results and buttons left, legs table right', () => {
  const m = finished();
  assert.ok(m.view().winner, 'the match is over');
  for (const cw of [false, true]) {
    const d = parse(D.render(m.view(), { words: WORDS, header: HEADER, wide: true, compactWide: cw, summaryButtons: [{ label: 'NEW GAME', act: 'newGame' }, { label: 'REMATCH', act: 'rematch', main: true }], savedLine: 'Saved' }));
    const dds = d.querySelector('.dds');
    assert.ok(dds.classList.contains('wide') && dds.classList.contains('sumv'), dds.className);
    assert.ok(d.querySelector('.dds-hd .pill.over'), 'MATCH OVER in the header');
    assert.ok(d.querySelector('.wl .sc2.win') && d.querySelector('.wl .sc2.run') && d.querySelector('.wl .btns [data-act="rematch"]') && d.querySelector('.wl .saved'));
    assert.ok(d.querySelector('.wr .ltab .lrow'));
  }
});
test('summary, upright: one column as before', () => {
  const d = parse(D.render(finished().view(), { words: WORDS, header: HEADER }));
  assert.ok(!d.querySelector('.wl') && d.querySelector('.sum .ltab'));
});

// Upright Easy Mode measured 1233px against its 1232px design height, which scrolled 1px on tablets (review 2026-12-19).
// The upright screen's bottom padding was cut to 16px to give it room.
test('upright play screens keep a 16px bottom padding (Easy Mode fits its 1232px design)', () => {
  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'scoring.css'), 'utf8');
  assert.match(css, /\.dds:not\(\.wide\)\{padding-bottom:16px\}/);
});

// scorecard.css registered "@property --a" as an angle for its spinning ring; that turned the game screen's --a
// (Player 1's blue) into 0deg everywhere, so Player 1's Cricket marks went white and lost their strike-through (owner
// photo 2026-12-19). No app stylesheet may register or animate a variable the game screens use.
test('no app stylesheet registers or animates a game-screen colour variable', () => {
  const fs = require('fs'), path = require('path');
  const root = fs.readFileSync(path.join(__dirname, '..', 'scoring.css'), 'utf8');
  const vars = [...new Set([...root.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1]))];
  for (const f of ['account.css', 'scorecard.css', 'friends.css', 'casual.css']) {
    const css = fs.readFileSync(path.join(__dirname, '..', 'scoring_app', f), 'utf8');
    for (const v of vars) {
      assert.ok(!new RegExp('@property\\s+' + v + '\\b').test(css), f + ' registers ' + v);
      assert.ok(!new RegExp('@keyframes[^}]*\\{[^}]*' + v + ':').test(css), f + ' animates ' + v);
    }
  }
});

// Bigger controls on upright screens (owner 2026-12-20, review I5): on an iPhone SE (zoom 0.54) the Normal/Easy switch
// was 17-21px, Single/Double/Treble 19px, the quick scores 24px, back/settings 30px and Cricket MISS 28px. Room comes
// from a shorter header and score boxes and tighter Last 3 / Last 6 rows; every screen still fits its 1232px design.
test('upright: the small controls get at least 62px design height (about 34px on an iPhone SE)', () => {
  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'scoring.css'), 'utf8');
  const h = (sel) => {
    const re = new RegExp(sel.replace(/[.()*+?^${}|[\]\\]/g, '\\$&') + '\\{[^}]*height:(\\d+)px');
    const m = css.match(re); assert.ok(m, 'no rule for ' + sel); return Number(m[1]);
  };
  assert.ok(h('.dds:not(.wide) .modesw button') >= 62);
  assert.ok(h('.dds:not(.wide) .mults button') >= 62);
  assert.ok(h('.dds:not(.wide) .q') >= 62);
  assert.ok(h('.dds:not(.wide) .dds-hd .ic') >= 72);
  assert.ok(h('.dds:not(.wide) .cricket .miss') >= 62);
  assert.match(css, /\.dds:not\(\.wide\) \.crow>div,[^{]*\{min-height:(6[2-9]|[7-9]\d)px/, 'Cricket rows at least 62px');
});

// Sideways phones (owner 2026-12-20): the 501 | Cricket leg switches were 17px tall on a small phone. The leg number
// sits beside the switch, so the switch fills the tile: at least 50px design height (about 26px on a 667x375 phone).
test('sideways setup: each leg tile is one row, label beside the switch, switch at least 50px tall', () => {
  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'scoring_app', 'casual.css'), 'utf8');
  const rule = (sel) => { const i = css.lastIndexOf(sel + '{'); assert.ok(i >= 0, 'no rule ' + sel); return css.slice(i, css.indexOf('}', i)); };
  assert.match(rule('.dds.cs.csw .lt'), /flex-direction:row/);
  const h = Number(rule('.dds.cs.csw .lt .lg').match(/height:(\d+)px/)[1]);
  assert.ok(h >= 50, 'switch ' + h + 'px');
});
