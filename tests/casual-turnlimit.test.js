const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parse } = require('./lib/mini-dom');

// The turn limit on casual play's screens (docs/superpowers/specs/2026-12-20-turn-limit-design.md): the setup row,
// the turn counter, the red FINAL TURN / SUDDEN DEATH box, the tie-bull screen and the summary rows.
global.DDMatch = require('../scoring_app/match-engine.js');
global.DDScoring = require('../scoring_app/scoring-model.js');
global.DDScreens = require('../scoring_app/scoring-screens.js');
const C = require('../scoring_app/casual.js');
const EN = require('../scoring_app/i18n/casual.en.js');
const MS = require('../scoring_app/i18n/casual.ms.js');

const txt = (el) => el.textContent.replace(/\s+/g, ' ').trim();
function memStore() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; }
function site(words, storage) {
  const doc = parse('<html><body><main id="app"></main></body></html>');
  const root = doc.getElementById('app');
  const timers = [];
  const h = C.start(root, { storage: storage || memStore(), words: words || EN, later: (f, ms) => { timers.push({ f, ms }); return timers.length; } });
  const q = (sel) => root.querySelector(sel);
  const tap = (sel) => { const el = q(sel); assert.ok(el, sel); el.dispatchEvent({ type: 'click', bubbles: true, target: el }); };
  const type = (sel, v) => { const el = q(sel); el.value = v; el.dispatchEvent({ type: 'input', bubbles: true, target: el }); };
  const run = () => { while (timers.length) timers.shift().f(); };
  return { root, h, q, tap, type, timers, run };
}
function begin(s, game, limit) {
  s.type('#csA', 'Josh'); s.type('#csB', 'Sam');
  if (game) s.tap(`[data-cs="game"][data-v="${game}"]`);
  s.tap('[data-cs="best"][data-v="1"]');
  if (limit) s.tap(`[data-cs="limit"][data-v="${limit}"]`);
  s.tap('[data-cs="start"]');
  s.tap('[data-act="bull"][data-v="a"]');
}
// a 501 turn total typed on the keypad
function total(s, n) { String(n).split('').forEach((d) => s.tap(`[data-act="digit"][data-v="${d}"]`)); s.tap('[data-act="submit"]'); }
// ten turns each: Josh left on aLeft, Sam on bLeft
function tenEach(s, aLeft, bLeft, stopBefore) {
  for (let i = 0; i < 10; i++) {
    total(s, i === 9 ? 96 - aLeft : 45);
    if (stopBefore && i === 9) return;
    total(s, i === 9 ? 96 - bLeft : 45);
  }
}
const box = (s) => s.root.querySelector('.dds-ft');

test('setup shows a Turn limit row, Off picked by default', () => {
  const s = site();
  const btns = s.root.querySelectorAll('[data-cs="limit"]');
  assert.deepEqual(btns.map((b) => b.getAttribute('data-v')), ['0', '10', '15', '20', '25']);
  assert.ok(btns[0].classList.contains('on'));
  assert.equal(txt(btns[0].querySelector('b')), 'OFF');
  assert.ok(txt(s.root).includes('TURN LIMIT'));
});

test('picking 20 is remembered and starts a match with turnLimit 20', () => {
  const st = memStore();
  let s = site(EN, st);
  s.tap('[data-cs="limit"][data-v="20"]');
  s = site(EN, st);
  assert.ok(s.q('[data-cs="limit"][data-v="20"]').classList.contains('on'));
  begin(s, null, null);
  assert.equal(s.h.match().format().turnLimit, 20);
});

test('header line3 ends with • 20 TURNS and drops DOUBLE OUT', () => {
  // DOUBLE OUT gives way so the line fits an upright phone's header (spec example: BEST OF 5 • 501 • 20 TURNS)
  assert.equal(C.headerFor({ game: '501', bestOf: 5, turnLimit: 20 }, EN).line3, 'BEST OF 5 LEGS • 501 • 20 TURNS');
  assert.equal(C.headerFor({ game: '501', bestOf: 1, turnLimit: 10 }, MS).line3, '1 LEG • 501 • 10 GILIRAN');
  assert.equal(C.headerFor({ game: '501', bestOf: 5, turnLimit: 0 }, EN).line3, 'BEST OF 5 LEGS • 501 • DOUBLE OUT');
});

test('the counter shows TURN n OF L in Normal mode, Easy mode and Cricket', () => {
  let s = site(); begin(s, '501', 10);
  total(s, 45); total(s, 45);
  assert.equal(txt(s.q('.entry .lv')), 'TURN 2 OF 10');
  s.tap('[data-act="digit"][data-v="4"]');
  assert.ok(txt(s.q('.entry .lv')).startsWith('leaves'));
  s.tap('[data-act="mode"][data-v="darts"]');
  assert.ok(txt(s.q('.turnp .who')).startsWith('TURN 2 OF 10'));
  s = site(); begin(s, 'cricket', 15);
  assert.ok(txt(s.q('.turnp .who')).startsWith('TURN 1 OF 15'));
});

test('FINAL TURN box appears once when a player\'s last turn starts, with the name line', () => {
  const s = site(); begin(s, '501', 10);
  for (let i = 0; i < 9; i++) { total(s, 45); total(s, 45); }
  const b = box(s);
  assert.ok(b, 'box shown');
  assert.equal(b.getAttribute('role'), 'status');
  assert.equal(txt(b.querySelector('b')), 'FINAL TURN');
  assert.equal(txt(b.querySelector('span')), 'JOSH · TURN 10 OF 10');
  s.run();
  assert.equal(box(s), null, 'gone after its time');
  total(s, 45);
  assert.equal(txt(box(s).querySelector('span')), 'SAM · TURN 10 OF 10');
});

test('the box shows for 2 s and then fades', () => {
  const s = site(); begin(s, '501', 10);
  for (let i = 0; i < 9; i++) { total(s, 45); total(s, 45); }
  assert.equal(s.timers[0].ms, 2000);
  s.timers.shift().f();
  assert.ok(box(s).classList.contains('out'));
  assert.equal(s.timers[0].ms, 300);
});

test('SUDDEN DEATH box appears with the SCORES LEVEL line on an extra turn', () => {
  const s = site(); begin(s, '501', 10);
  tenEach(s, 40, 40);
  assert.equal(txt(box(s).querySelector('b')), 'SUDDEN DEATH');
  assert.equal(txt(box(s).querySelector('span')), 'SCORES LEVEL · ONE EXTRA TURN EACH');
  assert.ok(txt(s.q('.entry .lv')) === 'EXTRA TURN');
});

test('the box sits outside the game screen and goes when a pop-up opens', () => {
  const s = site(); begin(s, '501', 10);
  for (let i = 0; i < 9; i++) { total(s, 45); total(s, 45); }
  assert.ok(box(s));
  assert.equal(s.root.querySelector('.dds .dds-ft'), null);
  s.tap('[data-act="gear"]');
  assert.equal(box(s), null);
  s.tap('[data-act="closePop"]');
  assert.equal(box(s), null, 'shown once only');
});

test('tie bull screen reads "Nearest to the bull wins the leg" and tapping a player wins the leg', () => {
  const s = site(); begin(s, '501', 10);
  tenEach(s, 2, 2);
  total(s, 0); total(s, 0);
  assert.ok(txt(s.root).includes('Nearest to the bull wins the leg'));
  assert.equal(txt(s.q('[data-act="tieBull"][data-v="a"] span')), 'Wins leg 1');
  s.tap('[data-act="tieBull"][data-v="b"]');
  assert.equal(s.h.match().view().winner, 'b');
  assert.ok(txt(s.root).includes('Bull throw'));
});

test('summary rows show Turn limit · 40 left', () => {
  const s = site(); begin(s, '501', 10);
  tenEach(s, 40, 72);
  assert.ok(txt(s.root).includes('Turn limit · 40 left'));
});

test('summary row shows Turn limit · 40 pts for Cricket', () => {
  const s = site(); begin(s, 'cricket', 10);
  const dart = (n, m) => s.tap(`[data-act="dart"][data-v="${n}:${m}"]`);
  const miss = () => s.tap('[data-act="miss"]');
  dart(20, 3); dart(20, 2); miss(); s.tap('[data-act="enter"]');
  miss(); miss(); miss(); s.tap('[data-act="enter"]');
  for (let i = 0; i < 18; i++) { miss(); miss(); miss(); s.tap('[data-act="enter"]'); }
  assert.ok(txt(s.root).includes('Turn limit · 40 pts'));
});

test('BM shows MATA PENENTUAN, and FINAL TURN stays English', () => {
  let s = site(MS); begin(s, '501', 10);
  for (let i = 0; i < 9; i++) { total(s, 45); total(s, 45); }
  assert.equal(txt(box(s).querySelector('b')), 'FINAL TURN');
  s = site(MS); begin(s, '501', 10);
  tenEach(s, 40, 40);
  assert.equal(txt(box(s).querySelector('b')), 'MATA PENENTUAN');
});

test('a header line too long for its space shrinks its text to fit instead of being cut', () => {
  const S = global.DDScreens;
  // a stub line: 8.2 px of width per px of font for 42 characters, in a 292 px space
  const el = { style: {}, clientWidth: 292, get scrollWidth() { return Math.round(parseFloat(this.style.fontSize || '17') * 20.5); } };
  S.shrinkLine(el, 17, 11);
  assert.ok(el.scrollWidth <= el.clientWidth, 'fits: ' + el.style.fontSize);
  assert.equal(el.style.fontSize, '14px');
  const ok = { style: {}, clientWidth: 400, scrollWidth: 300 };
  S.shrinkLine(ok, 17, 11);
  assert.equal(ok.style.fontSize, undefined, 'a line that fits is left alone');
});

// Final review I-1: the reminder shows in every game, not only the first one.
test('the FINAL TURN box shows again after Rematch', () => {
  const s = site(); begin(s, '501', 10);
  tenEach(s, 40, 72);
  s.run();
  s.tap('[data-act="rematch"]');
  if (s.q('[data-act="bull"][data-v="a"]')) s.tap('[data-act="bull"][data-v="a"]');
  for (let i = 0; i < 9; i++) { total(s, 45); total(s, 45); }
  assert.ok(box(s), 'box shown in the rematch');
});
