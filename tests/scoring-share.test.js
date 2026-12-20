const { test } = require('node:test');
const assert = require('node:assert/strict');
const S = require('../scoring-model.js');
global.DDMatch = require('../match-engine.js');
const Share = require('../scoring_app/share-card.js');

// The shareable match card (docs/superpowers/specs/2026-12-20-share-card-design.md).

const T = (n, m) => ({ n, m });
const MISS = T(0, 0);
const NOW = new Date(2026, 11, 20, 21, 5);
const make = (game, bestOf, extra) => S.create(Object.assign({ format: S.formatFor(Object.assign({ game, bestOf }, extra && extra.f)), names: { a: 'Josh', b: 'Krystle' }, now: () => 1000 }, extra || {}));
// throw the bull at the start of each leg when asked; Choice: the closest player picks the game
function bullIfAsked(m, side, game) {
  if (m.view().ask === 'bull') m.bull(side || 'a');
  if (m.view().ask === 'choice') m.choice('game', game || 'x01');
}
// 501: side wins with 180, 180, then `out` (finished on dart k); the other side scores `other` each turn
function win501(m, side, out, k, other) {
  bullIfAsked(m, side);
  const leg = m.view().leg;
  while (m.view().ask === 'turn' && m.view().leg === leg) {
    const v = m.view();
    if (v.throwing !== side) { m.total(other || 0); continue; }
    if (v.sides[side].left > out) m.total(Math.min(180, v.sides[side].left - out));
    else { m.total(out); m.finishDart(k); }
  }
}
function winCricket(m, side) {
  const leg = m.view().leg;
  let mine = 0;
  while (m.view().ask === 'turn' && m.view().leg === leg) {
    const v = m.view();
    if (v.throwing !== side) { m.darts([MISS, MISS, MISS]); continue; }
    m.darts([[T(20, 3), T(19, 3), T(18, 3)], [T(17, 3), T(16, 3), T(15, 3)], [T(25, 2), T(25, 1)]][mine++]);
  }
}

test('cardData: 501 best of 3 — legs, darts, per-leg average, 180s, high checkout, best leg', () => {
  const m = make('501', 3);
  win501(m, 'a', 141, 3, 0);          // Josh: 180, 180, 141 on the 3rd dart = 9 darts
  win501(m, 'b', 141, 3, 60);
  win501(m, 'a', 141, 3, 0);
  const d = Share.cardData(m, { now: NOW, picks: { game: '501', bestOf: 3 } });
  assert.equal(d.date, '2026-12-20');
  assert.equal(d.game, 'x01');
  assert.equal(d.bestOf, 3);
  assert.deepEqual(d.names, { a: 'Josh', b: 'Krystle' });
  assert.equal(d.winner, 'a');
  assert.deepEqual(d.legsWon, { a: 2, b: 1 });
  assert.equal(d.legs.length, 3);
  assert.equal(d.legs[0].winner, 'a');
  assert.equal(d.legs[0].darts, 9);
  assert.equal(d.legs[0].fig.a, 167);
  assert.equal(d.legs[0].finish.score, 141);
  assert.equal(d.legs[0].finish.dart, 3);
  assert.equal(d.h2h.a.t180, 4);
  assert.equal(d.h2h.a.hiOut, 141);
  assert.equal(d.h2h.a.bestLeg, 9);
  assert.equal(d.h2h.b.bestLeg, 9);
  assert.equal(d.h2h.a.mpr, null, 'no Cricket played');
});

test('cardData: checkout darts — a leg finished on the 1st dart counts 1 dart for that turn', () => {
  const m = make('501', 1);
  win501(m, 'a', 141, 3, 0);
  const m2 = make('501', 1);
  bullIfAsked(m2, 'a');
  m2.total(180); m2.total(0); m2.total(180); m2.total(0); m2.total(101); m2.total(0); m2.total(40); m2.finishDart(1);
  const d = Share.cardData(m2, { now: NOW, picks: { game: '501', bestOf: 1 } });
  assert.equal(d.legs[0].darts, 10);
  assert.equal(d.legs[0].fig.a, 150.3);
  assert.equal(d.h2h.a.hiOut, 40);
});

test('cardData: choice match — both 501 rows and MPR, a Cricket leg shows its finishing number', () => {
  const m = make('choice', 3, { f: { legs: ['x01', 'cricket'] } });
  win501(m, 'a', 141, 3, 0);
  bullIfAsked(m, 'b');
  winCricket(m, 'b');
  bullIfAsked(m, 'a', 'x01');
  win501(m, 'a', 141, 3, 0);
  const d = Share.cardData(m, { now: NOW, picks: { game: 'choice', bestOf: 3 } });
  assert.equal(d.game, 'choice');
  assert.equal(d.legs[1].game, 'cricket');
  assert.equal(d.legs[1].finish.number, 25);
  assert.equal(d.legs[1].darts, 8);
  assert.ok(d.legs[1].fig.b > 0, 'cricket leg figure is MPR');
  assert.notEqual(d.h2h.a.avg3, null);
  assert.notEqual(d.h2h.b.mpr, null);
  assert.ok(d.h2h.b.marks > 0);
});

/* ---------- Task 2: drawing and sharing ---------- */
const EN = require('../scoring_app/i18n/casual.en.js');
const MS = require('../scoring_app/i18n/casual.ms.js');
function bo3() {
  const m = make('501', 3);
  win501(m, 'a', 141, 3, 0); win501(m, 'b', 141, 3, 60); win501(m, 'a', 141, 3, 0);
  return Share.cardData(m, { now: NOW, picks: { game: '501', bestOf: 3 } });
}
function stubCanvas() {
  const texts = [];
  let font = '10px sans-serif';
  const ctx = new Proxy({
    fillText(t, x, y) { texts.push({ t: String(t), x, y, font }); },
    measureText(t) { const px = Number((/(\d+)px/.exec(font) || [0, 10])[1]); return { width: String(t).length * px * 0.55 }; },
    set font(f) { font = f; }, get font() { return font; }
  }, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { if (k === 'font') font = v; else o[k] = v; return true; } });
  return { width: 0, height: 0, texts, getContext: () => ctx, toBlob(cb) { cb({ size: 1, type: 'image/png' }); } };
}

test('lines: everything the card says, in English', () => {
  const L = Share.lines(bo3(), EN).join('\n');
  for (const s of ['DARTDRAW', 'BEST OF 3 LEGS • 501 • DOUBLE OUT', 'Josh', 'Krystle', '2–1', 'WINNER', 'RUNNER-UP',
    'Average', 'First 9', '180s', 'High checkout', 'Best leg (darts)', '141 out', 'Scored with DartDraw', '20 Dec 2026']) {
    assert.ok(L.includes(s), 'missing ' + s);
  }
  assert.ok(!L.includes('MPR'), 'no Cricket rows for a 501 match');
  assert.equal(Share.lines(bo3(), EN).filter((x) => /^LEG [123]\b/.test(x)).length, 3, 'one row per leg');
});

test('lines: BM words when the app is in BM', () => {
  const L = Share.lines(bo3(), MS).join('\n');
  for (const s of ['PEMENANG', 'NAIB JUARA', 'Purata', 'Skor oleh DartDraw', 'TERBAIK DARIPADA 3 LEG']) assert.ok(L.includes(s), 'missing ' + s);
});

test('nine legs fit: best of 9 with long names stays inside 1350 px, names cut with …', () => {
  const m = S.create({ format: S.formatFor({ game: '501', bestOf: 9 }), names: { a: 'Bartholomew Montgomery-Smythe', b: 'Krystle Anastasia Wellington' }, now: () => 1 });
  for (let i = 0; i < 9 && !m.view().winner; i++) win501(m, i % 2 ? 'b' : 'a', 141, 3, 0);
  const d = Share.cardData(m, { now: NOW, picks: { game: '501', bestOf: 9 } });
  assert.ok(d.legs.length >= 9);
  const c = stubCanvas();
  Share.draw(c, d, EN);
  assert.equal(c.width, 1080); assert.equal(c.height, 1350);
  assert.ok(c.texts.length > 20);
  c.texts.forEach((x) => { assert.ok(x.y <= 1350 && x.y >= 0, 'inside: ' + x.t + ' at ' + x.y); assert.ok(x.x >= 0 && x.x <= 1080, 'x inside: ' + x.t); });
  const nm = c.texts.filter((x) => x.t.startsWith('Bartholomew') && !x.t.includes(' · '));
  assert.ok(nm.length > 0 && nm.every((x) => x.t.length <= 18 && x.t.endsWith('…')), JSON.stringify(nm.map((x) => x.t)));
});

function fakeEnv(nav) {
  const clicked = [];
  const doc = { body: { appendChild() {}, removeChild() {} }, createElement: (tag) => ({ tag, style: {}, click() { clicked.push(this); }, setAttribute(k, v) { this[k] = v; } }) };
  const win = { navigator: nav || {}, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} }, File: function (parts, name, o) { this.name = name; this.type = o.type; }, setTimeout: (f) => f() };
  return { doc, win, clicked };
}

test('fileName: lowercase names and date', () => {
  assert.equal(Share.fileName(bo3()), 'dartdraw-josh-v-krystle-2026-12-20.png');
});

test('fallback: no file sharing saves the picture with its file name', async () => {
  const e = fakeEnv({});
  const r = await Share.share({ doc: e.doc, win: e.win, data: bo3(), w: EN, canvas: stubCanvas() });
  assert.equal(r, 'saved');
  assert.equal(e.clicked.length, 1);
  assert.equal(e.clicked[0].download, 'dartdraw-josh-v-krystle-2026-12-20.png');
});

test('share: the phone shares the picture and the line of text; a cancel is not an error', async () => {
  let got = null;
  const e = fakeEnv({ canShare: () => true, share: (o) => { got = o; return Promise.resolve(); } });
  assert.equal(await Share.share({ doc: e.doc, win: e.win, data: bo3(), w: EN, blob: { size: 1 } }), 'shared');
  assert.equal(got.files[0].name, 'dartdraw-josh-v-krystle-2026-12-20.png');
  assert.equal(got.text, 'Josh beat Krystle 2–1 at 501 · DartDraw');
  const c = fakeEnv({ canShare: () => true, share: () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })) });
  assert.equal(await Share.share({ doc: c.doc, win: c.win, data: bo3(), w: EN, blob: { size: 1 } }), 'cancelled');
  assert.equal(c.clicked.length, 0);
});

/* ---------- Task 3: the Share button at match over ---------- */
const { parse } = require('./lib/mini-dom');
global.DDScoring = require('../scoring_app/scoring-model.js');
global.DDScreens = require('../scoring_app/scoring-screens.js');
const C = require('../scoring_app/casual.js');
const fs = require('fs');
const path = require('path');
const memStore = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
function site(extra) {
  const doc = parse('<html><body><main id="app"></main></body></html>'), root = doc.getElementById('app');
  const win = { addEventListener() {}, removeEventListener() {}, history: { pushState() {}, back() {} } };
  const h = C.start(root, Object.assign({ storage: memStore(), words: EN, win }, extra || {}));
  const q = (sel) => doc.querySelector(sel);
  const tap = (sel) => { const el = q(sel); assert.ok(el, sel); el.dispatchEvent({ type: 'click', bubbles: true, target: el }); };
  const type = (sel, v) => { const el = q(sel); el.value = v; el.dispatchEvent({ type: 'input', bubbles: true, target: el }); };
  return { doc, root, q, tap, type };
}
function playToEnd(s) {
  s.type('#csA', 'Josh'); s.type('#csB', 'Krystle');
  s.tap('[data-cs="best"][data-v="1"]');
  s.tap('[data-cs="start"]');
  s.tap('[data-act="bull"][data-v="a"]');
  const quick = (v) => s.tap('[data-act="quick"][data-v="' + v + '"]');
  quick(180); quick(26); quick(180); quick(26);
  ['1', '4', '1'].forEach((d) => s.tap('[data-act="digit"][data-v="' + d + '"]'));
  s.tap('[data-act="submit"]');
  s.tap('[data-act="finish"][data-v="3"]');
}
const flush = () => new Promise((r) => setTimeout(r, 0));

test('match over: NEW GAME, SHARE, REMATCH in one row; Share sends this game to the card', async () => {
  const calls = [];
  const fake = { cardData: Share.cardData, make: () => Promise.resolve({ size: 1 }), share: (o) => { calls.push(o); return Promise.resolve('saved'); } };
  global.DDShare = fake;
  try {
    const s = site();
    playToEnd(s);
    const btns = [...s.root.querySelectorAll('.sum .btns button')];
    assert.deepEqual(btns.map((b) => b.textContent.trim()), ['NEW GAME', 'SHARE', 'REMATCH']);
    assert.ok(btns[2].className.includes('main'));
    assert.ok(s.q('.sum .btns').className.includes('n3'));
    await flush();
    s.tap('.sum [data-act="share"]');
    await flush(); await flush();
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].data.names, { a: 'Josh', b: 'Krystle' });
    assert.equal(calls[0].data.winner, 'a');
    assert.ok(calls[0].blob, 'the picture made at match over is used');
    assert.equal(s.q('.dd-toast').textContent.trim(), 'Picture downloaded');
  } finally { delete global.DDShare; }
});

test('match over without the card module: no Share button', () => {
  delete global.DDShare;
  const s = site();
  playToEnd(s);
  assert.deepEqual([...s.root.querySelectorAll('.sum .btns button')].map((b) => b.textContent.trim()), ['NEW GAME', 'REMATCH']);
});

test('offline file and site carry the card code', () => {
  const html = fs.readFileSync(path.join(__dirname, '../scoring_app/casual-play.html'), 'utf8');
  assert.ok(html.includes('function cardData('));
  const idx = fs.readFileSync(path.join(__dirname, '../scoring_app/index.html'), 'utf8');
  assert.ok(/help\.js"><\/script>\s*<script src="share-card\.js"><\/script>\s*<script src="casual\.js">/.test(idx));
  assert.ok(fs.readFileSync(path.join(__dirname, '../scoring_app/sw.js'), 'utf8').includes("'/share-card.js'"));
});

/* ---------- final review fixes ---------- */
function richEnv(nav) {
  const clicked = [], added = [];
  const mk = (tag) => {
    const el = { tag, style: {}, children: [], l: {}, className: '', innerHTML: '',
      click() { clicked.push(this); }, setAttribute(k, v) { this[k] = v; },
      addEventListener(t, f) { (this.l[t] = this.l[t] || []).push(f); },
      querySelector() { return null; }, appendChild(c) { this.children.push(c); } };
    return el;
  };
  const doc = { body: { appendChild(e) { added.push(e); }, removeChild() {} }, createElement: mk };
  const win = { navigator: nav || {}, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} }, File: function (parts, name, o) { this.name = name; this.type = o.type; }, setTimeout: (f) => f() };
  return { doc, win, clicked, added };
}
const BLOB = { size: 1, type: 'image/png' };

test('review I-2: a share refused for lack of a tap shows the picture instead of downloading it', async () => {
  const e = richEnv({ canShare: () => true, share: () => Promise.reject(Object.assign(new Error('x'), { name: 'NotAllowedError' })) });
  assert.equal(await Share.share({ doc: e.doc, win: e.win, data: bo3(), w: EN, blob: BLOB }), 'shown');
  assert.equal(e.clicked.length, 0, 'no download');
  assert.ok(e.added.some((x) => /dds-card/.test(x.className)));
});

test('review I-2: a second share while the first is still open is not an error and downloads nothing', async () => {
  const e = richEnv({ canShare: () => true, share: () => Promise.reject(Object.assign(new Error('x'), { name: 'InvalidStateError' })) });
  assert.equal(await Share.share({ doc: e.doc, win: e.win, data: bo3(), w: EN, blob: BLOB }), 'cancelled');
  assert.equal(e.clicked.length, 0);
});

test('review I-2: a phone that can share but whose picture is not ready yet gets the picture shown, not a late share', async () => {
  let calls = 0;
  const e = richEnv({ canShare: () => true, share: () => { calls++; return Promise.resolve(); } });
  assert.equal(await Share.share({ doc: e.doc, win: e.win, data: bo3(), w: EN, canvas: stubCanvas() }), 'shown');
  assert.equal(calls, 0, 'never shares after a wait');
});

test('review I-2: a touch phone that cannot share pictures shows the picture to press and hold; a computer downloads it', async () => {
  const t = richEnv({ maxTouchPoints: 5 });
  assert.equal(await Share.share({ doc: t.doc, win: t.win, data: bo3(), w: EN, blob: BLOB }), 'shown');
  assert.equal(t.clicked.length, 0);
  const d = richEnv({ maxTouchPoints: 0 });
  assert.equal(await Share.share({ doc: d.doc, win: d.win, data: bo3(), w: EN, blob: BLOB }), 'saved');
  assert.equal(d.clicked.length, 1);
  assert.equal(EN.shareSaved, 'Picture downloaded');
});

test('review I-2: a quick double tap on SHARE shares once', async () => {
  let n = 0, release;
  global.DDShare = { cardData: Share.cardData, make: () => Promise.resolve(BLOB), share: () => { n++; return new Promise((r) => { release = r; }); } };
  try {
    const s = site();
    playToEnd(s);
    await flush();
    s.tap('.sum [data-act="share"]'); s.tap('.sum [data-act="share"]');
    assert.equal(n, 1);
    release('shared'); await flush();
    s.tap('.sum [data-act="share"]');
    assert.equal(n, 2, 'a later tap shares again');
  } finally { delete global.DDShare; }
});

test('review I-3: Best leg counts 501 legs only, and a Cricket card has no Best leg row', () => {
  const m = make('choice', 3, { f: { legs: ['x01', 'cricket'] } });
  win501(m, 'a', 141, 3, 0);
  bullIfAsked(m, 'a');
  winCricket(m, 'a');
  const d = Share.cardData(m, { now: NOW, picks: { game: 'choice', bestOf: 3 } });
  assert.equal(d.h2h.a.bestLeg, 9, 'the 8-dart Cricket leg is not a 501 best leg');
  const c = make('cricket', 1);
  bullIfAsked(c, 'a'); winCricket(c, 'a');
  const L = Share.lines(Share.cardData(c, { now: NOW, picks: { game: 'cricket', bestOf: 1 } }), EN).join('\n');
  assert.ok(!L.includes('Best leg'));
  assert.ok(L.includes('MPR'));
});

test('review I-1: the three match-over buttons may wrap onto two lines, never cut with …', () => {
  const css = fs.readFileSync(path.join(__dirname, '../scoring.css'), 'utf8');
  const rule = css.split('\n').find((l) => l.startsWith('.dds .sum .btns.n3 button'));
  assert.ok(rule && !/ellipsis|nowrap/.test(rule), rule);
  assert.match(rule, /white-space:normal/);
});

// ---- turn limit (docs/superpowers/specs/2026-12-20-turn-limit-design.md) ----
// best of 1 with a 10-turn limit: ten turns each, Josh left on aLeft, Krystle on bLeft
function limited(aLeft, bLeft, after) {
  const m = make('501', 1, { f: { turnLimit: 10 } });
  m.bull('a');
  for (let i = 0; i < 10; i++) { m.total(i === 9 ? 96 - aLeft : 45); m.total(i === 9 ? 96 - bLeft : 45); }
  if (after) after(m);
  return Share.cardData(m, { now: NOW, picks: { game: '501', bestOf: 1, turnLimit: 10 } });
}

test('card shows Turn limit · 40 left for a 501 leg won on the limit', () => {
  const d = limited(40, 72);
  assert.equal(d.legs[0].finish.endedBy, 'limit');
  assert.equal(d.legs[0].finish.left, 40);
  assert.ok(Share.lines(d, EN).some((x) => x.includes('Josh · Turn limit · 40 left')));
  assert.ok(Share.lines(d, MS).some((x) => x.includes('Had giliran · baki 40')));
});

test('card shows Bull throw for a tie-bull leg', () => {
  const d = limited(2, 2, (m) => { m.bust(); m.bust(); m.tieBull('b'); });
  assert.equal(d.legs[0].finish.endedBy, 'bull');
  assert.ok(Share.lines(d, EN).some((x) => x.includes('Krystle · Bull throw')));
});

test('limit legs do not count for best leg or high checkout', () => {
  const d = limited(40, 72);
  assert.equal(d.h2h.a.bestLeg, null);
  assert.equal(d.h2h.a.hiOut, null);
});

test('card game line says the turn limit', () => {
  assert.ok(Share.lines(limited(40, 72), EN).includes('1 LEG • 501 • DOUBLE OUT • 10 TURNS'));
});
