// Scoring app Help and first-time tips (spec docs/superpowers/specs/2026-12-20-scoring-help-design.md,
// plan docs/superpowers/plans/2026-12-20-scoring-help.md).
const { test } = require('node:test');
const assert = require('node:assert/strict');

const EN = require('../scoring_app/i18n/help.en.js');
const MS = require('../scoring_app/i18n/help.ms.js');

const IDS = ['first', 'setup', 'bull', 'normal', 'easy', 'bust', 'fix', 'cricket', 'choice', 'settings', 'over', 'login', 'scorecard', 'friends', 'saved'];
const ACCOUNT_IDS = ['login', 'scorecard', 'friends', 'saved'];
const TIP_KEYS = ['setup', 'bull', 'choice', 'normal', 'easy', 'cricket', 'turns', 'over'];

/* ---------- Task 1: the words ---------- */

test('help words: EN has every topic id in order, the account ones marked', () => {
  assert.deepEqual(EN.topics.map((t) => t.id), IDS);
  EN.topics.forEach((t) => assert.equal(t.accounts === true, ACCOUNT_IDS.includes(t.id), t.id));
  assert.deepEqual(Object.keys(EN.tips).sort(), TIP_KEYS.slice().sort());
});

function shape(o) {
  if (Array.isArray(o)) return o.map(shape);
  if (o && typeof o === 'object') { const r = {}; Object.keys(o).sort().forEach((k) => { r[k] = shape(o[k]); }); return r; }
  return typeof o;
}
test('help words: BM has exactly the same keys, topic ids, tip keys and related ids as EN; nothing empty', () => {
  assert.deepEqual(Object.keys(MS.ui).sort(), Object.keys(EN.ui).sort());
  assert.deepEqual(MS.topics.map((t) => t.id), IDS);
  MS.topics.forEach((t, i) => {
    assert.deepEqual(t.related, EN.topics[i].related, t.id);
    assert.equal(t.accounts === true, EN.topics[i].accounts === true, t.id);
    assert.equal(t.body.length > 0, true, t.id);
  });
  assert.deepEqual(Object.keys(MS.tips).sort(), Object.keys(EN.tips).sort());
  for (const W of [EN, MS]) {
    const strings = [].concat(Object.values(W.ui), Object.values(W.tips), ...W.topics.map((t) => [t.title].concat(t.body)));
    strings.forEach((s) => assert.ok(typeof s === 'string' && s.trim().length > 0, JSON.stringify(s)));
  }
  assert.deepEqual(shape(MS.ui), shape(EN.ui));
});

test('help words: every related id exists and is not the topic itself; 1-3 related per topic', () => {
  for (const W of [EN, MS]) W.topics.forEach((t) => {
    assert.ok(t.related.length >= 1 && t.related.length <= 3, t.id);
    t.related.forEach((r) => { assert.ok(IDS.includes(r), t.id + ' -> ' + r); assert.notEqual(r, t.id); });
    if (!t.accounts) t.related.forEach((r) => assert.ok(!ACCOUNT_IDS.includes(r), t.id + ' links an account topic'));
  });
});

test('help words: BM keeps darts terms in English', () => {
  const easy = MS.topics.find((t) => t.id === 'easy').body.join(' ');
  ['SINGLE', 'DOUBLE', 'TREBLE', 'BULL', 'MISS'].forEach((w) => assert.match(easy, new RegExp('\\b' + w + '\\b'), w));
});

test('help words: easy topic says 25, Bull and Miss ignore Double and Treble, and a miss shows M', () => {
  const easy = EN.topics.find((t) => t.id === 'easy').body.join(' ');
  assert.match(easy, /25, Bull and Miss/);
  assert.match(easy, /\bM\b/);
});

/* ---------- Task 2: topics, screen -> topic, search, tip memory ---------- */

const H = require('../scoring_app/help.js');

function memStore() { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; }, m }; }
const badStore = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };

test('topics hides account topics when accounts are off', () => {
  assert.deepEqual(H.topics(EN, { accounts: false }).map((t) => t.id), IDS.filter((i) => !ACCOUNT_IDS.includes(i)));
  assert.deepEqual(H.topics(EN, { accounts: true }).map((t) => t.id), IDS);
});

test('topicFor maps every screen key', () => {
  const want = { setup: 'setup', bull: 'bull', choice: 'choice', normal: 'normal', easy: 'easy', cricket: 'cricket', turns: 'fix', edit: 'fix',
    over: 'over', bust: 'bust', checkout: 'bust', settings: 'settings', login: 'login', scorecard: 'scorecard', friends: 'friends', nonsense: 'first' };
  Object.keys(want).forEach((k) => assert.equal(H.topicFor(k), want[k], k));
});

test('search: blank gives all; part of a word, any case; BM words found in BM topics', () => {
  const all = H.topics(EN, { accounts: false });
  assert.equal(H.search(all, '').length, all.length);
  assert.equal(H.search(all, '   ').length, all.length);
  assert.ok(H.search(all, 'chec').some((t) => t.id === 'bust'));
  assert.ok(H.search(all, 'CHEC').some((t) => t.id === 'bust'));
  assert.deepEqual(H.search(all, 'zzqx'), []);
  const ms = H.topics(MS, { accounts: false });
  assert.ok(H.search(ms, 'giliran').length > 0);
  assert.ok(H.search(ms, 'tersasar').some((t) => t.id === 'normal'));
});

test('tips: unseen, then seen once marked; reset makes them unseen; a storage that throws still remembers for the page', () => {
  const st = memStore();
  assert.equal(H.tipSeen(st, 'setup'), false);
  H.markTip(st, 'setup');
  assert.equal(H.tipSeen(st, 'setup'), true);
  assert.equal(H.tipSeen(st, 'bull'), false);
  assert.deepEqual(JSON.parse(st.m['dd-tips']), ['setup']);
  H.resetTips(st);
  assert.equal(H.tipSeen(st, 'setup'), false);
  assert.equal(H.tipSeen(badStore, 'easy'), false);
  H.markTip(badStore, 'easy');
  assert.equal(H.tipSeen(badStore, 'easy'), true);
  H.resetTips(badStore);
  assert.equal(H.tipSeen(badStore, 'easy'), false);
});

/* ---------- Task 3: the Help sheet ---------- */

const { parse } = require('./lib/mini-dom');

function fakeWin() {
  const l = {}, calls = [];
  return {
    calls, l,
    history: { pushState(s, t) { calls.push(['push', s]); }, back() { calls.push(['back']); (l.popstate || []).slice().forEach((f) => f({ type: 'popstate' })); } },
    addEventListener(t, f) { (l[t] = l[t] || []).push(f); },
    removeEventListener(t, f) { l[t] = (l[t] || []).filter((x) => x !== f); }
  };
}
function page() { return parse('<html><body><div id="app"></div></body></html>'); }
function click(el) { el.dispatchEvent({ type: 'click', bubbles: true, preventDefault() {} }); }
function type(el, v) { el.value = v; el.dispatchEvent({ type: 'input', bubbles: true }); }
const txt = (e) => (e ? e.textContent.trim() : null);

test('sheet: opens at a topic with its title, body and related links, over the page', () => {
  const doc = page(), win = fakeWin();
  const h = H.open(doc, { hw: EN, topic: 'easy', accounts: false, win });
  assert.ok(doc.body.querySelector('.ddh'));
  assert.equal(h.el.getAttribute('role'), 'dialog');
  assert.equal(txt(doc.querySelector('.ddh-topic h2')), 'Scoring dart by dart (Easy mode)');
  assert.deepEqual(doc.querySelectorAll('.ddh-rel [data-topic]').map((e) => e.getAttribute('data-topic')), ['normal', 'bust', 'fix']);
  assert.ok(txt(doc.querySelector('.ddh-back')).includes('All topics'));
  assert.ok(doc.querySelector('.ddh-x'));
  assert.deepEqual(win.calls[0], ['push', { ddHelp: 1 }]);
  assert.equal(H.isOpen(), true);
  h.close();
});

test('sheet: All topics lists every visible topic, Your first game first and highlighted', () => {
  const doc = page(), win = fakeWin();
  const h = H.open(doc, { hw: EN, accounts: false, win });
  const rows = doc.querySelectorAll('.ddh-list [data-topic]');
  assert.deepEqual(rows.map((e) => e.getAttribute('data-topic')), IDS.filter((i) => !ACCOUNT_IDS.includes(i)));
  assert.ok(rows[0].classList.contains('lead'));
  assert.ok(doc.querySelector('.ddh-q'));
  h.close();
  const h2 = H.open(doc, { hw: EN, accounts: true, win });
  assert.equal(doc.querySelectorAll('.ddh-list [data-topic]').length, IDS.length);
  h2.close();
});

test('sheet: search filters rows and shows the no-results line', () => {
  const doc = page(), win = fakeWin();
  const h = H.open(doc, { hw: EN, accounts: false, win });
  type(doc.querySelector('.ddh-q'), 'chec');
  const ids = doc.querySelectorAll('.ddh-list [data-topic]').map((e) => e.getAttribute('data-topic'));
  assert.ok(ids.includes('bust'));
  assert.ok(ids.length < IDS.length - ACCOUNT_IDS.length);
  assert.equal(doc.querySelector('.ddh-none'), null);
  type(doc.querySelector('.ddh-q'), 'zzqx');
  assert.equal(doc.querySelectorAll('.ddh-list [data-topic]').length, 0);
  assert.equal(txt(doc.querySelector('.ddh-none')), EN.ui.noResults);
  h.close();
});

test('sheet: a row or a related link opens that topic; All topics goes back to the list', () => {
  const doc = page(), win = fakeWin();
  const h = H.open(doc, { hw: EN, accounts: false, win });
  click(doc.querySelector('.ddh-list [data-topic="cricket"]'));
  assert.equal(txt(doc.querySelector('.ddh-topic h2')), 'Cricket');
  click(doc.querySelector('.ddh-rel [data-topic="choice"]'));
  assert.equal(txt(doc.querySelector('.ddh-topic h2')), 'Choice matches');
  click(doc.querySelector('.ddh-back'));
  assert.ok(doc.querySelector('.ddh-list'));
  h.close();
});

test('sheet: ✕ and the veil close it, onClose runs once, history goes back once', () => {
  for (const sel of ['.ddh-x', '.ddh-veil']) {
    const doc = page(), win = fakeWin(); let closed = 0;
    H.open(doc, { hw: EN, topic: 'bull', accounts: false, win, onClose: () => { closed++; } });
    click(doc.querySelector(sel));
    assert.equal(doc.querySelector('.ddh'), null, sel);
    assert.equal(closed, 1, sel);
    assert.equal(win.calls.filter((c) => c[0] === 'back').length, 1, sel);
    assert.equal(H.isOpen(), false);
    assert.equal((win.l.popstate || []).length, 0, 'popstate listener removed');
  }
});

test('sheet: the phone Back (popstate) closes it without calling history.back again', () => {
  const doc = page(), win = fakeWin(); let closed = 0;
  H.open(doc, { hw: EN, topic: 'bull', accounts: false, win, onClose: () => { closed++; } });
  (win.l.popstate || []).slice().forEach((f) => f({ type: 'popstate' }));
  assert.equal(doc.querySelector('.ddh'), null);
  assert.equal(closed, 1);
  assert.equal(win.calls.filter((c) => c[0] === 'back').length, 0);
});

test('sheet: opening twice keeps one sheet and switches topic', () => {
  const doc = page(), win = fakeWin();
  const a = H.open(doc, { hw: EN, topic: 'bull', accounts: false, win });
  const b = H.open(doc, { hw: EN, topic: 'cricket', accounts: false, win });
  assert.equal(doc.querySelectorAll('.ddh').length, 1);
  assert.equal(a.el, b.el);
  assert.equal(txt(doc.querySelector('.ddh-topic h2')), 'Cricket');
  assert.equal(win.calls.filter((c) => c[0] === 'push').length, 1);
  b.close();
});

/* ---------- Task 4: hooks in the shared game screens ---------- */

const SM = require('../scoring-model.js');
const D = require('../scoring-screens.js');
const CW = require('../scoring_app/i18n/casual.en.js');
const HEADER = { title: 'DARTDRAW', line2: 'CASUAL PLAY', line3: 'BEST OF 5 LEGS • 501 • DOUBLE OUT' };
const mk = (game, bestOf) => SM.create({ format: SM.formatFor({ game, bestOf }), names: { a: 'Ahmad', b: 'Daniel' }, now: () => 1000 });
const sopts = (o) => Object.assign({ words: CW, header: HEADER, pill: null, mode: 'total', typed: '' }, o || {});
function mountIt(m, extra) {
  const doc = parse('<div id="r"></div>'), root = doc.getElementById('r');
  const seen = { help: [], draws: [], tipsAgain: 0 };
  const h = D.mount(root, m, sopts(Object.assign({ onHelp: (k) => seen.help.push(k), onDraw: (d) => seen.draws.push(d), onTipsAgain: () => { seen.tipsAgain++; } }, extra || {})));
  const tap = (sel) => { const el = root.querySelector(sel); assert.ok(el, sel); el.dispatchEvent({ type: 'click', bubbles: true, target: el }); };
  return { root, seen, tap, h };
}

test('screens: no onHelp, no ? button (header unchanged)', () => {
  const m = mk('501', 5); m.bull('a');
  const d = parse(D.render(m.view(), sopts()));
  assert.equal(d.querySelector('[data-act="help"]'), null);
});

test('screens: onHelp puts a ? right before the gear, in the full and the slim header', () => {
  const m = mk('501', 5); m.bull('a');
  for (const o of [{}, { wide: true, compactWide: true }]) {
    const d = parse(D.render(m.view(), sopts(Object.assign({ onHelp() {} }, o))));
    const q = d.querySelector('.dds-hd [data-act="help"]');
    assert.ok(q, JSON.stringify(o));
    assert.equal(q.textContent.trim(), '?');
    assert.equal(q.getAttribute('aria-label'), 'Help');
    const rt = q.parentNode.children;
    assert.equal(rt[rt.indexOf(q) + 1].getAttribute('data-act'), 'gear');
  }
});

test('screens: match over keeps the ? beside the MATCH OVER pill', () => {
  const m = mk('501', 1); m.bull('a'); m.total(180); m.total(0); m.total(180); m.total(0); m.total(141); m.finishDart(3);
  assert.ok(m.view().winner);
  const d = parse(D.render(m.view(), sopts({ onHelp() {} })));
  assert.ok(d.querySelector('.dds-hd .rt [data-act="help"]'));
  assert.ok(d.querySelector('.dds-hd .rt .pill.over'));
});

test('screens: ? in Easy mode with 2 darts keyed reports easy and keeps the darts, the player and the match', () => {
  const m = mk('501', 5); m.bull('a');
  const { root, seen, tap } = mountIt(m, { mode: 'darts' });
  tap('[data-act="mult"][data-v="3"]'); tap('.grid [data-act="dart"][data-v="20"]'); tap('.grid [data-act="dart"][data-v="19"]');
  const before = root.innerHTML, events = m.events().length;
  tap('[data-act="help"]');
  assert.deepEqual(seen.help, ['easy']);
  assert.equal(root.innerHTML, before);
  assert.equal(m.events().length, events);
  assert.deepEqual(root.querySelectorAll('.slot b').map((e) => e.textContent.trim()), ['T20', '19', '–']);
});

test('screens: ? in Normal mode with "14" typed reports normal and keeps 14', () => {
  const m = mk('501', 5); m.bull('a');
  const { root, seen, tap } = mountIt(m);
  tap('[data-act="digit"][data-v="1"]'); tap('[data-act="digit"][data-v="4"]');
  tap('[data-act="help"]');
  assert.deepEqual(seen.help, ['normal']);
  assert.equal(root.querySelector('.entry .val').textContent.trim(), '14');
});

test('screens: the screen key follows the screen: bull, cricket, choice, turns, settings', () => {
  const bull = mk('501', 5); let t = mountIt(bull); t.tap('[data-act="help"]'); assert.deepEqual(t.seen.help, ['bull']);
  const cr = mk('cricket', 5); cr.bull('a'); t = mountIt(cr); t.tap('[data-act="help"]'); assert.deepEqual(t.seen.help, ['cricket']);
  const m = mk('501', 5); m.bull('a'); t = mountIt(m);
  t.tap('[data-act="gear"]'); t.tap('.pop [data-act="help"]'); assert.deepEqual(t.seen.help, ['settings']);
  assert.ok(t.root.querySelector('.pop.gearp'), 'settings stays open');
  t.tap('[data-act="closePop"]'); t.tap('[data-act="back"]');
  if (t.root.querySelector('.turnsv')) { t.tap('[data-act="help"]'); assert.equal(t.seen.help[t.seen.help.length - 1], 'turns'); }
});

test('screens: Help inside the bust and checkout pop-ups reports them and the pop-up stays open', () => {
  const m = mk('501', 5); m.bull('a'); m.total(180); m.total(0); m.total(180); m.total(0);
  let t = mountIt(m);
  t.tap('[data-act="digit"][data-v="1"]'); t.tap('[data-act="digit"][data-v="5"]'); t.tap('[data-act="digit"][data-v="0"]'); t.tap('[data-act="submit"]');
  assert.ok(t.root.querySelector('.pop.bustq'));
  t.tap('.pop [data-act="help"]');
  assert.deepEqual(t.seen.help, ['bust']);
  assert.ok(t.root.querySelector('.pop.bustq'));
  t.tap('[data-act="cancel"]');
  t.tap('[data-act="digit"][data-v="1"]'); t.tap('[data-act="digit"][data-v="4"]'); t.tap('[data-act="digit"][data-v="1"]'); t.tap('[data-act="submit"]');
  assert.ok(t.root.querySelector('.pop.finish'));
  t.tap('.pop [data-act="help"]');
  assert.equal(t.seen.help[1], 'checkout');
  assert.ok(t.root.querySelector('.pop.finish'));
});

test('screens: settings has Help and Show tips again; Show tips again calls onTipsAgain and says so', () => {
  const m = mk('501', 5); m.bull('a');
  const { root, seen, tap } = mountIt(m);
  tap('[data-act="gear"]');
  assert.ok(root.querySelector('.pop [data-act="help"]'));
  tap('.pop [data-act="tipsAgain"]');
  assert.equal(seen.tipsAgain, 1);
  assert.equal(root.querySelector('.pop [data-act="tipsAgain"]').textContent.trim(), CW.tipsReset);
  tap('[data-act="closePop"]'); tap('[data-act="gear"]');
  assert.equal(root.querySelector('.pop [data-act="tipsAgain"]').textContent.trim(), CW.tipsAgain);
});

test('screens: onDraw reports the screen key, mid-turn and the open pop-up after each draw', () => {
  const m = mk('501', 5); m.bull('a');
  const { seen, tap } = mountIt(m, { mode: 'darts' });
  const last = () => seen.draws[seen.draws.length - 1];
  tap('[data-act="mult"][data-v="1"]');
  assert.deepEqual(last(), { key: 'easy', midTurn: false, popup: null });
  tap('.grid [data-act="dart"][data-v="20"]');
  assert.deepEqual(last(), { key: 'easy', midTurn: true, popup: null });
  tap('[data-act="gear"]');
  assert.deepEqual(last(), { key: 'settings', midTurn: true, popup: 'gear' });   // the keyed dart stays under settings
});

test('screens: keys are ignored while the page says Help is open (paused)', () => {
  const m = mk('501', 5); m.bull('a');
  let paused = true; const keys = [];
  const oldDoc = global.document;
  global.document = { addEventListener: (t, f) => keys.push(f), removeEventListener() {} };
  try {
    const { root } = mountIt(m, { paused: () => paused });
    keys[0]({ key: '6', target: { tagName: 'BODY' }, preventDefault() {} });
    assert.equal(root.querySelector('.entry .val').textContent.trim(), '');
    paused = false;
    keys[0]({ key: '6', target: { tagName: 'BODY' }, preventDefault() {} });
    assert.equal(root.querySelector('.entry .val').textContent.trim(), '6');
  } finally { global.document = oldDoc; }
});

/* ---------- Task 5: Help and tips in the app ---------- */

const fs = require('fs');
const path = require('path');
global.DDMatch = require('../scoring_app/match-engine.js');
global.DDScoring = require('../scoring_app/scoring-model.js');
global.DDScreens = require('../scoring_app/scoring-screens.js');
global.DDHelp = H;
global.DD_HELP_EN = EN;
global.DD_HELP_MS = MS;
const C = require('../scoring_app/casual.js');
const CMS = require('../scoring_app/i18n/casual.ms.js');

function site(storage, extra) {
  const doc = parse('<html><body><main id="app"></main></body></html>'), root = doc.getElementById('app'), win = fakeWin();
  const h = C.start(root, Object.assign({ storage, words: CW, win }, extra || {}));
  const q = (sel) => doc.querySelector(sel);
  const tap = (sel) => { const el = q(sel); assert.ok(el, sel); el.dispatchEvent({ type: 'click', bubbles: true, target: el }); };
  const type = (sel, v) => { const el = q(sel); el.value = v; el.dispatchEvent({ type: 'input', bubbles: true, target: el }); };
  return { doc, root, h, q, tap, type, win };
}
function closeAll(s) { const x = s.q('.ddh .ddh-x'); if (x) s.tap('.ddh .ddh-x'); const g = s.q('.ddh-tip .ddh-got'); if (g) s.tap('.ddh-tip .ddh-got'); }
function toGame(s, game) {
  s.type('#csA', 'Ahmad'); s.type('#csB', 'Daniel');
  if (game) s.tap('[data-cs="game"][data-v="' + game + '"]');
  closeAll(s);
  s.tap('[data-cs="start"]');
}

test('app: setup has a ? that opens Help at Setting up a game', () => {
  const s = site(memStore());
  closeAll(s);
  s.tap('[data-cs="help"]');
  assert.equal(txt(s.q('.ddh-topic h2')), 'Setting up a game');
  closeAll(s);
});

test('app: the game screen ? opens the topic for that screen; the game stays as it was', () => {
  const st = memStore(); H.markTip(st, 'setup'); H.markTip(st, 'bull');
  const s = site(st);
  toGame(s);
  s.tap('.dds-hd [data-act="help"]');
  assert.equal(txt(s.q('.ddh-topic h2')), 'The bull throw');
  s.tap('.ddh .ddh-x');
  assert.equal(s.q('.ddh'), null);
  assert.ok(s.q('.dds'));
});

test('app: first visit to setup shows its tip once; the next start shows none', () => {
  const st = memStore();
  const s = site(st);
  assert.equal(txt(s.q('.ddh-tip p')), EN.tips.setup);
  s.tap('.ddh-tip .ddh-got');
  assert.equal(s.q('.ddh-tip'), null);
  const s2 = site(st);
  assert.equal(s2.q('.ddh-tip'), null);
});

test('app: a tip waits while a pop-up is open or a turn is half keyed', () => {
  const st = memStore(); ['setup', 'bull'].forEach((k) => H.markTip(st, k));
  const s = site(st);
  toGame(s);
  s.tap('[data-act="bull"][data-v="a"]');
  closeAll(s);
  // Normal-mode tip seen; now switch to Easy with a dart keyed: no Easy tip until the turn is entered.
  s.tap('[data-act="gear"]');
  assert.equal(s.q('.ddh-tip'), null, 'no tip over settings');
  s.tap('.pop [data-act="mode"][data-v="darts"]');
  s.tap('[data-act="closePop"]');
  closeAll(s);
  H.resetTips(st); ['setup', 'bull', 'normal'].forEach((k) => H.markTip(st, k));
  s.tap('.grid [data-act="dart"][data-v="20"]');
  assert.equal(s.q('.ddh-tip'), null, 'no tip mid-turn');
});

test('app: More help opens that screen\'s topic', () => {
  const s = site(memStore());
  s.tap('.ddh-tip .ddh-more');
  assert.equal(s.q('.ddh-tip'), null);
  assert.equal(txt(s.q('.ddh-topic h2')), 'Setting up a game');
  closeAll(s);
});

test('app: Show tips again brings the tips back', () => {
  const st = memStore(); ['setup', 'bull', 'normal'].forEach((k) => H.markTip(st, k));
  const s = site(st);
  toGame(s);
  s.tap('[data-act="bull"][data-v="a"]');
  assert.equal(s.q('.ddh-tip'), null);
  s.tap('[data-act="gear"]'); s.tap('.pop [data-act="tipsAgain"]'); s.tap('[data-act="closePop"]');
  assert.equal(txt(s.q('.ddh-tip p')), EN.tips.normal);
  closeAll(s);
});

test('app: account topics hidden unless accounts are on', () => {
  let s = site(memStore());
  closeAll(s); s.tap('[data-cs="help"]'); s.tap('.ddh-back');
  assert.ok(!s.doc.querySelectorAll('.ddh-list [data-topic]').some((e) => e.getAttribute('data-topic') === 'login'));
  closeAll(s);
  s = site(memStore(), { accounts: true });
  closeAll(s); s.tap('[data-cs="help"]'); s.tap('.ddh-back');
  assert.ok(s.doc.querySelectorAll('.ddh-list [data-topic]').some((e) => e.getAttribute('data-topic') === 'login'));
  closeAll(s);
});

test('app: BM words give BM Help', () => {
  const s = site(memStore(), { words: CMS });
  assert.equal(txt(s.q('.ddh-tip p')), MS.tips.setup);
  s.tap('.ddh-tip .ddh-more');
  assert.equal(txt(s.q('.ddh-topic h2')), 'Menyediakan permainan');
  closeAll(s);
});

test('app: storage that throws shows each tip at most once per page load', () => {
  H.resetTips(badStore);
  const s = site(badStore);
  assert.ok(s.q('.ddh-tip'));
  s.tap('.ddh-tip .ddh-got');
  const s2 = site(badStore);
  assert.equal(s2.q('.ddh-tip'), null);
});

test('app: index.html loads help.css and the help scripts before casual.js; the service worker caches them', () => {
  const html = fs.readFileSync(path.join(__dirname, '../scoring_app/index.html'), 'utf8');
  assert.match(html, /href="\/?help\.css"/);
  const order = ['i18n/help.en.js', 'i18n/help.ms.js', 'help.js', 'casual.js'].map((f) => html.indexOf(f + '"'));
  order.forEach((i, k) => assert.ok(i > 0, 'missing ' + k));
  assert.ok(order[0] < order[3] && order[1] < order[3] && order[2] < order[3]);
  const sw = fs.readFileSync(path.join(__dirname, '../scoring_app/sw.js'), 'utf8');
  ['/help.css', '/help.js', '/i18n/help.en.js', '/i18n/help.ms.js'].forEach((f) => assert.ok(sw.includes("'" + f + "'"), f));
});

test('app: the offline file has Help in English only', () => {
  const one = fs.readFileSync(path.join(__dirname, '../scoring_app/casual-play.html'), 'utf8');
  assert.ok(one.includes('DD_HELP_EN'));
  assert.ok(one.includes('DDHelp'));
  assert.ok(!one.includes('var DD_HELP_MS'));   // casual.js names it; the BM help file itself is left out
});

/* ---------- final review fixes (2026-12-20) ---------- */

const standIn = () => ({ getItem: () => null, setItem() {}, removeItem() {} });   // app.js / offline file when storage is blocked

test('review I-1: a tip not dismissed goes when the screen changes: the setup tip is gone after START GAME, the bull tip shows', () => {
  const s = site(memStore());
  assert.equal(txt(s.q('.ddh-tip p')), EN.tips.setup);
  s.type('#csA', 'Ahmad'); s.type('#csB', 'Daniel');
  s.tap('[data-cs="start"]');
  assert.equal(s.doc.querySelectorAll('.ddh-tip').length, 1);
  assert.equal(txt(s.q('.ddh-tip p')), EN.tips.bull);
  closeAll(s);
});

test('review I-1: a tip goes when a pop-up opens or a dart is keyed', () => {
  const st = memStore(); ['setup', 'bull'].forEach((k) => H.markTip(st, k));
  let s = site(st);
  toGame(s); s.tap('[data-act="bull"][data-v="a"]');
  assert.equal(txt(s.q('.ddh-tip p')), EN.tips.normal);
  s.tap('[data-act="gear"]');
  assert.equal(s.q('.ddh-tip'), null, 'gone under settings');
  s.tap('[data-act="closePop"]');
  const st2 = memStore(); ['setup', 'bull', 'normal'].forEach((k) => H.markTip(st2, k));
  s = site(st2, {});
  toGame(s); s.tap('[data-act="bull"][data-v="a"]');
  s.tap('[data-act="gear"]'); s.tap('.pop [data-act="mode"][data-v="darts"]'); s.tap('[data-act="closePop"]');
  assert.equal(txt(s.q('.ddh-tip p')), EN.tips.easy);
  s.tap('.grid [data-act="dart"][data-v="20"]');
  assert.equal(s.q('.ddh-tip'), null, 'gone once a dart is keyed');
});

test('review I-2: with the app\'s blocked-storage stand-in a tip shows once per page load, not on every draw', () => {
  const st = standIn();
  const s = site(st);
  assert.ok(s.q('.ddh-tip'));
  s.tap('.ddh-tip .ddh-got');
  s.tap('[data-cs="game"][data-v="cricket"]');
  s.tap('[data-cs="best"][data-v="3"]');
  assert.equal(s.q('.ddh-tip'), null);
  assert.equal(H.tipSeen(st, 'setup'), true);
  assert.equal(H.tipSeen(standIn(), 'setup'), false, 'another storage has its own memory');
});

test('review I-3: the turns list shows its tip', () => {
  const st = memStore(); ['setup', 'bull', 'normal'].forEach((k) => H.markTip(st, k));
  const s = site(st);
  toGame(s); s.tap('[data-act="bull"][data-v="a"]');
  s.tap('[data-act="quick"][data-v="60"]');
  s.tap('.dds-hd [data-act="back"]');
  assert.ok(s.q('.turnsv'));
  assert.equal(txt(s.q('.ddh-tip p')), EN.tips.turns);
  closeAll(s);
});

test('review I-4: Choice help says the closest player chooses to start the leg or pick the game', () => {
  const tip = EN.tips.choice, topic = EN.topics.find((t) => t.id === 'choice').body.join(' ');
  for (const t of [tip, topic]) { assert.match(t, /start the leg/i); assert.match(t, /pick the game/i); }
  assert.match(topic, /picks 501 or Cricket/);
  const mt = MS.tips.choice, mtopic = MS.topics.find((t) => t.id === 'choice').body.join(' ');
  for (const t of [mt, mtopic]) { assert.match(t, /mulakan leg/i); assert.match(t, /pilih permainan/i); }
});

test('help setup topic mentions the turn limit in EN and BM (spec 2026-12-20-turn-limit-design.md)', () => {
  const body = (W) => W.topics.find((t) => t.id === 'setup').body.join(' ');
  assert.ok(body(EN).includes("Turn limit: pick 10–25 turns each. When it's reached, the lower 501 score (or more Cricket points) wins the leg; if level, one extra turn each, then nearest to the bull."));
  assert.ok(body(MS).includes('Had giliran: pilih 10–25 giliran setiap pemain.'));
});
