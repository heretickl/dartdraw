const { test } = require('node:test');
const assert = require('node:assert/strict');
const { txt, tick, click, newRoot } = require('./lib/scoring-app-client');

// The scorecard tab (scoring_app/scorecard.js): headline, the two cards and the chart, the breakdown drawer, recent matches.
const SC = global.DDScorecard, W = global.DD_CASUAL_EN;

const empty = { headline: { x01: { avg3: null, trend: null }, cricket: { mpr: null, trend: null } }, chart: { x01: [], cricket: [] },
  breakdown: { x01: {}, cricket: {} }, summary: { tournament: { events: 0, titles: 0, bestFinish: null, latest: null }, casual: { played: 0, wonPct: null, favouriteGame: null, mostPlayedWith: null } }, recent: [], notices: [] };
const x01 = { darts: 900, points: 6300, f9darts: 90, f9points: 700, checkoutTurns: 153, checkouts: 52, n180: 7, n140: 24, n100: 57, highFinish: 124, bestLegDarts: 15, legsPlayed: 60, legsWon: 35 };
const cr = { darts: 600, marks: 520, f9darts: 60, f9marks: 58, rounds5: 24, rounds9: 1, hatTricks: 3, whiteHorses: 2, bulls: 40, bestLegDarts: 17, legsPlayed: 28, legsWon: 16 };
const vals = [57, 59, 60.5, 58, 62, 61, 63.1, 66.7, 59.8, 64, 57.2, 61.9, 68.4];
const full = {
  headline: { x01: { avg3: 63.2, trend: 2.4 }, cricket: { mpr: 2.6, trend: -0.2 } },
  chart: { x01: vals.map((v, i) => ({ gameId: 'g' + i, at: '2026-10-' + String(10 + i).padStart(2, '0') + 'T10:00:00.000Z', value: v, kind: i % 3 ? 'casual' : 'tournament' })),
    cricket: [2.2, 2.4, 2.5, 2.3, 2.8].map((v, i) => ({ gameId: 'c' + i, at: '2026-10-20T10:00:00.000Z', value: v, kind: 'casual' })) },
  breakdown: { x01, cricket: cr },
  summary: { tournament: { events: 0, titles: 0, bestFinish: null, latest: null }, casual: { played: 38, wonPct: 57.89, favouriteGame: '501', mostPlayedWith: { name: 'Danny <b>', games: 14 } } },
  recent: [
    { id: '11111111-1111-4111-8111-111111111111', playedAt: '2026-11-03T12:00:00.000Z', game: '501', bestOf: 3, won: true, score: '2-1', opponent: { name: 'Danny <b>', guest: true }, headline: { avg3: 61.9 } },
    { id: '22222222-2222-4222-8222-222222222222', playedAt: '2026-11-02T12:00:00.000Z', game: 'cricket', bestOf: 5, won: false, score: '2-3', opponent: { name: 'Sara', guest: false }, headline: { mpr: 2.4 } }],
  notices: []
};
const one = { game: { id: '1', me: { name: 'Ahmad F', stats: { won: true, x01: { ...x01, darts: 90, points: 500 }, cricket: null } }, opponent: { name: 'Danny <b>', guest: true, stats: { won: false, x01: { ...x01, darts: 80, points: 400 }, cricket: null } } } };
const clone = (o) => JSON.parse(JSON.stringify(o));

function run(scorecard, over) {
  const calls = [];
  const ctx = Object.assign({ lang: 'en', words: W, wide: false, player: { id: 'p', firstName: 'Ahmad', lastName: 'Faizal', email: 'a@x.my' }, setPlayer() {}, go() {}, setLang() {},
    api: async (p, o) => {
      calls.push(p + (o && o.body ? ' ' + JSON.stringify(o.body) : ''));
      if (p.startsWith('/api/games/scorecard')) return { ok: true, status: 200, body: scorecard };
      if (p.startsWith('/api/games/one')) return { ok: true, status: 200, body: one };
      if (p.startsWith('/api/friends/list')) return { ok: true, status: 200, body: { friends: [], requests: [] } };
      return { ok: true, status: 200, body: { ok: true } };
    } }, over || {});
  const root = newRoot();
  SC.renderScorecard(root, ctx);
  const tap = (sel) => { const el = root.querySelector(sel); assert.ok(el, sel); click(el); };
  return { root, ctx, calls, tap };
}

test('no games: the headline shows a dash, never NaN, and invites a first game', async () => {
  const s = run(empty); await tick();
  const t = txt(s.root);
  assert.ok(!/NaN|undefined|null/.test(t), t);
  assert.equal(txt(s.root.querySelector('.sc-hd.x .v')), '–');
  assert.equal(txt(s.root.querySelector('.sc-hd.c .v')), '–');
  assert.ok(t.includes(W.scEmptyTitle) && t.includes(W.playCasualBtn));
});

test('the Tournaments filter asks the server for tournaments and says results will appear', async () => {
  const s = run(empty); await tick();
  s.tap('[data-f="tournament"]'); await tick();
  assert.ok(txt(s.root).includes(W.scTourEmpty));
  assert.ok(s.calls.some((c) => c.includes('filter=tournament')));
});

test('with games: both headline numbers and their trends show', async () => {
  const s = run(full); await tick();
  assert.equal(txt(s.root.querySelector('.sc-hd.x .v')), '63.2');
  assert.equal(txt(s.root.querySelector('.sc-hd.c .v')), '2.6');
  const t = txt(s.root);
  assert.ok(t.includes('▲ +2.4') && t.includes('▼ 0.2'), 'up and down trend chips');
  assert.ok(!/NaN|undefined|null/.test(t));
});

// "Played most with Danny · 1 games" read wrong: one game has its own words, in both languages.
test('played most with: 1 game, and 14 games', async () => {
  const once = clone(full); once.summary.casual.mostPlayedWith.games = 1;
  const s1 = run(once); await tick();
  s1.tap('[data-f="all"]'); await tick(); // the filter is remembered from the tests before
  const kinds = (s) => s.root.querySelectorAll('.sc-kind.c').map(txt).join(' ');
  assert.ok(kinds(s1).includes('Danny <b> · 1 game'), kinds(s1));
  assert.ok(!kinds(s1).includes('1 games'));
  const s = run(full); await tick();
  assert.ok(kinds(s).includes('Danny <b> · 14 games'), kinds(s));
  const MS = require('../scoring_app/i18n/casual.ms.js');
  assert.ok(W.scWithGames1 && MS.scWithGames1 && /\{name\}/.test(W.scWithGames1) && /\{name\}/.test(MS.scWithGames1));
});

// No screen scrolls (owner 2026-12-19): the scorecard is four tabs, Overview · 501 · Cricket · Matches, instead of one long page.
test('the scorecard has four tabs, Overview first, and Play in the header', async () => {
  const s = run(full); await tick();
  assert.deepEqual(s.root.querySelectorAll('.sc-sub [data-sub]').map((b) => b.getAttribute('data-sub')), ['ov', 'x', 'c', 'm']);
  assert.deepEqual(s.root.querySelectorAll('.sc-sub [data-sub]').map(txt), [W.scSubOv, W.scSub501, W.scSubCr, W.scSubM]);
  assert.ok(s.root.querySelector('[data-sub="ov"]').classList.contains('on'));
  assert.ok(s.root.querySelector('.sc-hd.x') && s.root.querySelector('.sc-kind.c'), 'Overview: the two cards and the summaries');
  assert.ok(!s.root.querySelector('#scChart') && !s.root.querySelector('.sc-m'), 'no chart or matches list on Overview');
  assert.ok(s.root.querySelector('.sc-me [data-go="#play"]'), 'Play sits in the header');
  assert.ok(!s.root.querySelector('#scMore') && !s.root.querySelector('.sc-drawer'), 'nothing opens downwards');
});

test('tapping the MPR card opens the Cricket tab: its chart and its 8 tiles', async () => {
  const s = run(full); await tick();
  s.tap('[data-g="c"]');
  assert.ok(s.root.querySelector('[data-sub="c"]').classList.contains('on'));
  assert.equal(txt(s.root.querySelector('#scChl')), W.scChartC);
  assert.equal(s.root.querySelectorAll('#scTiles .sc-tile').length, 8);
  assert.notDeepEqual(s.root.querySelectorAll('#scTiles .sc-lbl').map(txt).slice(0, 2), ['FIRST 9 AVG', 'CHECKOUTS']);
  s.tap('[data-sub="x"]');
  assert.equal(txt(s.root.querySelector('#scChl')), W.scChartX);
  assert.deepEqual(s.root.querySelectorAll('#scTiles .sc-lbl').map(txt), ['FIRST 9 AVG', 'CHECKOUTS', '180s', '140+', '100+', 'HIGH FINISH', 'BEST LEG', 'LEGS WON']);
  assert.ok(txt(s.root.querySelectorAll('#scTiles .sc-tile')[1]).includes('52 of 153'), 'checkouts 52 of 153');
  s.tap('[data-sub="ov"]');
  assert.ok(s.root.querySelector('.sc-hd.x') && !s.root.querySelector('#scChart'), 'and back to Overview');
});

test('the tab is kept for the same player (EN | BM redraw)', async () => {
  const s = run(full); await tick();
  s.tap('[data-sub="m"]');
  const r = newRoot(); SC.renderScorecard(r, s.ctx); await tick();
  assert.ok(r.querySelector('[data-sub="m"]').classList.contains('on'));
  click(r.querySelector('[data-sub="ov"]'));
});

test('matches page instead of scrolling: Page 1 of 2, then the next page', async () => {
  const s = run(full, { rowsPerPage: 1 }); await tick();
  s.tap('[data-sub="m"]');
  assert.equal(s.root.querySelectorAll('.sc-m').length, 1);
  assert.ok(txt(s.root.querySelector('.sc-m')).includes('Danny'));
  assert.equal(txt(s.root.querySelector('.sc-pg .n')), 'Page 1 of 2');
  assert.ok(s.root.querySelector('.sc-pg [data-pg="prev"]').hasAttribute('disabled'));
  s.tap('.sc-pg [data-pg="next"]');
  assert.ok(txt(s.root.querySelector('.sc-m')).includes('Sara'));
  assert.equal(txt(s.root.querySelector('.sc-pg .n')), 'Page 2 of 2');
  assert.ok(s.root.querySelector('.sc-pg [data-pg="next"]').hasAttribute('disabled'));
  s.tap('[data-sub="ov"]');
});

test('everything on one page: no pager', async () => {
  const s = run(full); await tick();
  s.tap('[data-sub="m"]');
  assert.equal(s.root.querySelectorAll('.sc-m').length, 2);
  assert.ok(!s.root.querySelector('.sc-pg .n'), 'no page numbers');
  s.tap('[data-sub="ov"]');
});

test('a name from the server is shown as text, never as markup', async () => {
  const s = run(full); await tick();
  s.tap('[data-sub="m"]');
  assert.ok(txt(s.root).includes('Danny <b>'));
  assert.ok(!s.root.querySelector('#scRecent b'));
  s.tap('[data-sub="ov"]');
});

test('a recent match opens its stats in a pop-up: asks the server once, both players side by side', async () => {
  const s = run(full); await tick();
  s.tap('[data-sub="m"]');
  s.tap('.sc-m .sc-row'); await tick();
  assert.equal(s.calls.filter((c) => c.startsWith('/api/games/one?id=11111111')).length, 1);
  const dlg = s.root.querySelector('.sc-ovl .sc-dlg');
  assert.ok(dlg, 'a pop-up, not a drawer');
  assert.deepEqual(dlg.querySelectorAll('.sc-cmp .hd span').map(txt).slice(1), ['Ahmad F', 'Danny <b>']);
  const rows = dlg.querySelectorAll('.sc-cmp .sc-cr');
  assert.equal(rows.length, 8, 'the 8 01 numbers');
  assert.equal(rows[0].querySelectorAll('span').length, 3, 'name, mine, theirs');
  s.tap('.sc-dlg [data-close]');
  assert.ok(!s.root.querySelector('.sc-ovl'), 'closed');
  s.tap('.sc-m .sc-row'); await tick();
  assert.ok(s.root.querySelector('.sc-ovl .sc-cmp'), 'open again at once');
  assert.equal(s.calls.filter((c) => c.startsWith('/api/games/one?id=11111111')).length, 1, 'not fetched again');
  s.tap('.sc-dlg [data-close]'); s.tap('[data-sub="ov"]');
});

test('a Choice match row shows both 3DA and MPR', async () => {
  const ch = clone(full);
  ch.recent[0].game = 'choice'; ch.recent[0].headline = { avg3: 61.9, mpr: 2.4 };
  const s = run(ch); await tick();
  s.tap('[data-sub="m"]');
  const row = txt(s.root.querySelector('.sc-m .sc-row'));
  s.tap('[data-sub="ov"]');
  assert.ok(row.includes('3DA 61.9') && row.includes('MPR 2.4'), row);
  assert.ok(!/\{\w+\}/.test(txt(s.root)), 'no literal {x}');
});

test('a 501 row shows only its 3DA, a Cricket row only its MPR', async () => {
  const s = run(full); await tick();
  s.tap('[data-sub="m"]');
  const rows = s.root.querySelectorAll('.sc-m .sc-row').map(txt);
  s.tap('[data-sub="ov"]');
  assert.ok(rows[0].includes('3DA 61.9') && !rows[0].includes('MPR'), rows[0]);
  assert.ok(rows[1].includes('MPR 2.4') && !rows[1].includes('3DA'), rows[1]);
});

test('on a shared phone: the same player keeps the filter and tab, a different player starts clean', async () => {
  const s = run(full); await tick();
  s.tap('[data-f="casual"]'); await tick();
  s.tap('[data-tab="friends"]'); await tick();
  const again = (pid) => { const r = newRoot(); SC.renderScorecard(r, Object.assign({}, s.ctx, { player: Object.assign({}, s.ctx.player, { id: pid }) })); return r; };
  let r = again('p'); await tick();
  assert.ok(r.querySelector('[data-f="casual"]').classList.contains('on'), 'same player keeps the filter (EN | BM redraw)');
  r = again('other'); await tick();
  assert.ok(r.querySelector('[data-f="all"]').classList.contains('on'), 'other player starts at All');
  assert.ok(r.querySelector('#scFriends').hasAttribute('hidden'), 'and on the Scorecard tab, not Friends');
  assert.ok(!r.querySelector('#scCard').hasAttribute('hidden'));
});

test('the header says since when the player has played, in the chosen language', async () => {
  const player = { id: 'p', firstName: 'Ahmad', lastName: 'Faizal', email: 'a@x.my', createdAt: '2026-10-05T10:00:00.000Z' };
  let s = run(full, { player }); await tick();
  assert.match(txt(s.root.querySelector('.sc-me')), /a@x\.my · Player since October 2026/);
  s = run(full, { player, lang: 'ms', words: global.DD_CASUAL_MS }); await tick();
  assert.match(txt(s.root.querySelector('.sc-me')), /Pemain sejak Oktober 2026/);
});

test('a 401 from the server sends the player to log in', async () => {
  let went = null, forgot = false;
  const root = newRoot();
  SC.renderScorecard(root, { lang: 'en', words: W, wide: false, player: { id: 'p', firstName: 'A', lastName: 'B', email: 'a@b.c' },
    setPlayer(p) { if (!p) forgot = true; }, go(h) { went = h; }, setLang() {}, api: async () => ({ ok: false, status: 401, body: { code: 'not_authenticated' } }) });
  await tick();
  assert.ok(forgot && went === '', 'forgot the player and went to the start screen');
});

// Measuring how many rows fit draws the list on trial first; only the last draw is the real one, so a list on page 2 is
// not sent back to page 1 by the trial draws (owner 2026-12-19: Next did nothing on a small phone).
test('fitRows: only the last draw is final, with the rows that fit', () => {
  const calls = [];
  let shown = 0;
  const list = { get scrollHeight() { return shown * 60; }, clientHeight: 250, getBoundingClientRect: () => ({ height: 250 }) };
  const row = { getBoundingClientRect: () => ({ height: 60 }) };
  list.querySelector = () => row;
  const host = { querySelector: () => list };
  const per = SC.fitRows(host, 12, (n, final) => { shown = n; calls.push([n, !!final]); });
  assert.equal(per, 4);
  assert.deepEqual(calls.map((c) => c[1]), calls.map((c, i) => i === calls.length - 1), 'only the last draw is final');
  assert.deepEqual(calls[calls.length - 1], [4, true]);
  const fixed = []; SC.fitRows(host, 12, (n, final) => fixed.push([n, !!final]), 3);
  assert.deepEqual(fixed, [[3, true]]);
});
