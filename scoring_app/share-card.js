/* The shareable match card: at match over, a 1080 x 1350 picture of the result, leg by leg, made on the phone and handed
   to the phone's Share menu (spec docs/superpowers/specs/2026-12-20-share-card-design.md). Nothing is uploaded. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DDShare = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var g = function () { return typeof self !== 'undefined' ? self : (typeof window !== 'undefined' ? window : global); };
  function M() { return g().DDMatch || (typeof require === 'function' ? require('../match-engine.js') : null); }
  function round(x, d) { var p = Math.pow(10, d); return Math.round(x * p) / p; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }

  /* The card's figures from a casual match (scoring-model create()). h2h[side]: the match head to head; a figure is
     null when its game wasn't played. legs[i].fig[side]: that leg's 3-dart average (501) or MPR (Cricket). */
  function cardData(match, opts) {
    opts = opts || {};
    var st = match.state(), names = match.names(), stats = M().stats(st).bySide;
    var picks = opts.picks || {};
    var h2h = {};
    ['a', 'b'].forEach(function (s) {
      h2h[s] = { avg3: stats[s].avg3, first9: stats[s].first9, mpr: stats[s].mpr, marks: stats[s].cricketDarts ? stats[s].marks : null,
        t180: stats[s].darts ? 0 : null, hiOut: null, bestLeg: null };
    });
    var legs = [], vlegs = match.view().legs || [];
    st.legs.forEach(function (l, i) {
      if (!l.winner) return;
      var acc = { a: { pts: 0, darts: 0 }, b: { pts: 0, darts: 0 } }, fin = null;
      l.turns.forEach(function (t) {
        var o = acc[t.side];
        o.darts += t.dartsUsed;
        o.pts += l.game === 'cricket' ? (t.marks || 0) : t.scored;
        if (l.game !== 'cricket' && t.scored === 180) h2h[t.side].t180++;
        if (t.checkout && t.side === l.winner) fin = t;
      });
      var fig = {};
      ['a', 'b'].forEach(function (s) {
        var o = acc[s];
        fig[s] = o.darts ? round(o.pts / o.darts * 3, l.game === 'cricket' ? 2 : 1) : null;
      });
      var w = l.winner, darts = acc[w].darts;
      // Best leg is a 501 figure (spec): a Cricket leg's darts aren't comparable
      // ... and only a leg finished on a checkout (a turn-limit or tie-bull leg is not a best leg, spec 2026-12-20)
      var ended = l.endedBy || 'checkout', vl = vlegs.filter(function (x) { return x.n === i + 1; })[0] || {};
      if (l.game !== 'cricket' && ended === 'checkout' && (h2h[w].bestLeg === null || darts < h2h[w].bestLeg)) h2h[w].bestLeg = darts;
      var fd = fin && fin.darts && fin.finishDart ? fin.darts[fin.finishDart - 1] : null;
      if (l.game !== 'cricket' && fin && (h2h[w].hiOut === null || fin.scored > h2h[w].hiOut)) h2h[w].hiOut = fin.scored;
      legs.push({ n: i + 1, game: l.game, winner: w, darts: darts, fig: fig,
        finish: { score: l.game !== 'cricket' && fin ? fin.scored : null, number: l.game === 'cricket' && fd ? fd.n : null, dart: l.finishDart,
          endedBy: ended, left: ended === 'limit' && l.game !== 'cricket' ? vl.leftAtEnd : null, points: ended === 'limit' && l.game === 'cricket' ? vl.pointsAtEnd : null } });
    });
    var game = picks.game === 'choice' ? 'choice' : picks.game === 'cricket' ? 'cricket' : 'x01';
    return { date: ymd(opts.now || new Date()), game: game, bestOf: picks.bestOf || legs.length, turnLimit: Number(picks.turnLimit) || 0, names: { a: names.a, b: names.b },
      winner: st.winner || null, legsWon: { a: st.legsWon.a, b: st.legsWon.b }, h2h: h2h, legs: legs };
  }

  /* ---------- the words on the card ---------- */
  var MONTHS = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    ms: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'] };
  function fmt(t, o) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined && o[k] !== null ? o[k] : ''; }); }
  function other(s) { return s === 'a' ? 'b' : 'a'; }
  function num(x) { return x === null || x === undefined ? '–' : String(x); }
  function short(name, max) { name = String(name || ''); return name.length > max ? name.slice(0, max - 1).replace(/\s+$/, '') + '…' : name; }
  function dateText(d, w) {
    var p = String(d.date).split('-'), m = MONTHS[w.lang === 'ms' ? 'ms' : 'en'];
    return Number(p[2]) + ' ' + m[Number(p[1]) - 1] + ' ' + p[0];
  }
  function gameLine(d, w) { return fmt(w['line3' + d.game + (d.bestOf === 1 ? 'one' : '')], { n: d.bestOf }) + (d.turnLimit ? ' • ' + fmt(w.line3Turns, { n: d.turnLimit }) : ''); }
  function gameName(d, w) { return d.game === 'cricket' ? w.gameNameCricket : d.game === 'choice' ? '501 / ' + w.gameNameCricket : w.gameNameX01; }
  function winnerOf(d) { return d.winner || (d.legsWon.b > d.legsWon.a ? 'b' : 'a'); }
  function scoreText(d) { var win = winnerOf(d); return d.legsWon[win] + '–' + d.legsWon[other(win)]; }
  function finishText(l, w) {
    var nth = w['nth' + l.finish.dart] || '';
    if (l.finish.endedBy === 'bull') return w.finishBull;
    if (l.finish.endedBy === 'limit') return l.game === 'cricket' ? fmt(w.finishLimitCricket, { pts: l.finish.points }) : fmt(w.finishLimitX01, { left: l.finish.left });
    if (l.game === 'cricket') return l.finish.number === 25 ? fmt(w.cardBull, { nth: nth }) : fmt(w.cardNumber, { number: l.finish.number, nth: nth });
    return fmt(w.cardOut, { score: l.finish.score });
  }
  // Head-to-head rows for the games this match had: [label, a, b]
  function h2hRows(d, w) {
    var a = d.h2h.a, b = d.h2h.b, rows = [], x01 = a.avg3 !== null || b.avg3 !== null, cr = a.mpr !== null || b.mpr !== null;
    if (x01) {
      rows.push([w.cardAvg, num(a.avg3), num(b.avg3)], [w.cardF9, num(a.first9), num(b.first9)], [w.card180, num(a.t180), num(b.t180)],
        [w.cardHiOut, num(a.hiOut), num(b.hiOut)], [w.cardBestLeg, num(a.bestLeg), num(b.bestLeg)]);
    }
    if (cr) rows.push([w.cardMpr, num(a.mpr), num(b.mpr)], [w.cardMarks, num(a.marks), num(b.marks)]);
    return rows;
  }
  function legRow(l, d, w) {
    return [w.legCol + ' ' + l.n, d.names[l.winner] + ' · ' + finishText(l, w), num(l.fig.a), num(l.fig.b), String(l.darts)];
  }
  /* Every text the card shows, in drawing order (what the tests read; draw() lays out the same pieces). */
  function lines(d, w) {
    var win = winnerOf(d), run = other(win);
    var out = [w.appName, dateText(d, w), gameLine(d, w), w.winner, d.names[win], scoreText(d), w.runnerUp, d.names[run]];
    h2hRows(d, w).forEach(function (r) { out.push(r[0] + ' ' + r[1] + ' | ' + r[2]); });
    out.push([w.legCol, w.wonByCol, d.names.a, d.names.b, w.dartsCol].join(' · '));
    d.legs.forEach(function (l) { out.push(legRow(l, d, w).join(' · ')); });
    out.push(w.cardFooter);
    return out;
  }

  /* ---------- drawing: 1080 x 1350, the app's dark look, inside a two-colour frame ---------- */
  var W = 1080, H = 1350, L = 92, R = 988;
  var C = { bg: '#0b0f16', panel: '#121926', line: '#232a37', ink: '#ffffff', dim: '#9aa6b5', sky: '#8fd8ff', a: '#35a7ff', b: '#f5b400', win: '#4dff8f',
    gold: '#f0b73a' };
  var BAR = "'Barlow Semi Condensed', 'Arial Narrow', sans-serif", MAN = "Manrope, 'Segoe UI', sans-serif";
  function text(ctx, t, x, y, font, color, align) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(t, x, y);
  }
  // shrink a font until the text fits the width
  function fit(ctx, t, weight, px, family, maxW) {
    for (; px > 12; px -= 2) { ctx.font = weight + ' ' + px + 'px ' + family; if (ctx.measureText(t).width <= maxW) break; }
    return weight + ' ' + px + 'px ' + family;
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function box(ctx, x, y, w, h, stroke) {
    rr(ctx, x, y, w, h, 24); ctx.fillStyle = C.panel; ctx.fill();
    if (stroke) { ctx.lineWidth = 3; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  // the frame: a blue-to-gold border (Player 1 to Player 2) with a thin inner line
  function frame(ctx) {
    var gr = ctx.createLinearGradient ? ctx.createLinearGradient(0, 0, W, H) : null;
    if (gr) { gr.addColorStop(0, C.a); gr.addColorStop(1, C.b); }
    rr(ctx, 24, 24, W - 48, H - 48, 44); ctx.lineWidth = 8; ctx.strokeStyle = gr || C.a; ctx.stroke();
    rr(ctx, 44, 44, W - 88, H - 88, 30); ctx.lineWidth = 2; ctx.strokeStyle = C.line; ctx.stroke();
  }
  // the DartDraw mark, as on the website: a gold ring with a D
  function mark(ctx, x, y, r) {
    ctx.beginPath(); if (ctx.arc) ctx.arc(x, y, r - 3, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, 'D', x, y + r * 0.36, '800 ' + Math.round(r * 1.02) + 'px ' + MAN, C.gold, 'center');
  }
  // a leg's game, as a small pill: 501 or CRICKET
  function pill(ctx, t, x, y, h) {
    ctx.font = '700 ' + Math.round(h * 0.55) + 'px ' + MAN;
    var tw = ctx.measureText(t).width, pw = tw + h * 0.8;
    rr(ctx, x, y - h * 0.74, pw, h, h / 2); ctx.lineWidth = 2; ctx.strokeStyle = C.sky; ctx.stroke();
    text(ctx, t, x + pw / 2, y - h * 0.74 + h * 0.7, '700 ' + Math.round(h * 0.55) + 'px ' + MAN, C.sky, 'center');
  }
  function draw(canvas, d, w) {
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d'), win = winnerOf(d), run = other(win), choice = d.game === 'choice';
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    frame(ctx);
    mark(ctx, L + 28, 100, 30);
    text(ctx, w.appName, L + 74, 121, '700 62px ' + BAR, C.ink);
    text(ctx, dateText(d, w), R, 116, '500 30px ' + MAN, C.dim, 'right');
    var gl = gameLine(d, w);
    text(ctx, gl, L, 176, fit(ctx, gl, '600', 30, MAN, R - L), C.sky);
    // the result: winner left, the legs score between, runner-up right
    var bw = 350, by = 210, bh = 168;
    [[win, L, w.winner, C.win], [run, R - bw, w.runnerUp, C.dim]].forEach(function (c) {
      var s = c[0], x = c[1], nm = short(d.names[s], 18);
      box(ctx, x, by, bw, bh, C[s]);
      text(ctx, c[2], x + bw / 2, by + 52, '700 28px ' + MAN, c[3], 'center');
      text(ctx, nm, x + bw / 2, by + 122, fit(ctx, nm, '700', 54, BAR, bw - 36), C.ink, 'center');
    });
    text(ctx, scoreText(d), W / 2, by + 118, '700 96px ' + BAR, C[win], 'center');
    // head to head, in a panel: Player 1 left, Player 2 right
    var rows = h2hRows(d, w), rh = rows.length > 5 ? 44 : 52, py = by + bh + 34, ph = 62 + rows.length * rh + 22;
    box(ctx, L, py, R - L, ph);
    var y = py + 50;
    text(ctx, short(d.names.a, 18), L + 30, y, '700 30px ' + MAN, C.a);
    text(ctx, short(d.names.b, 18), R - 30, y, '700 30px ' + MAN, C.b, 'right');
    y += 8;
    rows.forEach(function (r) {
      y += rh;
      text(ctx, r[1], L + 130, y, '700 38px ' + BAR, C.ink, 'center');
      text(ctx, r[0], W / 2, y, '500 29px ' + MAN, C.dim, 'center');
      text(ctx, r[2], R - 130, y, '700 38px ' + BAR, C.ink, 'center');
    });
    // leg by leg
    y = py + ph + 62;
    var col = { leg: L, won: L + (choice ? 210 : 90), fa: 730, fb: 860, darts: R };
    var hf = '600 24px ' + MAN;
    text(ctx, w.legCol, col.leg, y, hf, C.dim);
    text(ctx, w.wonByCol, col.won, y, hf, C.dim);
    text(ctx, short(d.names.a, 8), col.fa, y, fit(ctx, short(d.names.a, 8), '700', 24, MAN, 120), C.a, 'right');
    text(ctx, short(d.names.b, 8), col.fb, y, fit(ctx, short(d.names.b, 8), '700', 24, MAN, 120), C.b, 'right');
    text(ctx, w.dartsCol, col.darts, y, hf, C.dim, 'right');
    y += 14; ctx.fillStyle = C.line; ctx.fillRect(L, y, R - L, 2);
    var footY = H - 78, room = footY - 46 - y, lh = Math.min(62, Math.floor(room / Math.max(1, d.legs.length)));
    var fs = Math.max(18, Math.min(32, Math.floor(lh * 0.58)));
    d.legs.forEach(function (l, i) {
      y += lh;
      if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(L - 12, y - lh * 0.72, R - L + 24, lh); }
      var r = legRow(l, d, w), won = short(d.names[l.winner], 14) + ' · ' + finishText(l, w);
      text(ctx, String(l.n), col.leg + 18, y, '700 ' + fs + 'px ' + BAR, C.ink, 'center');
      if (choice) pill(ctx, (l.game === 'cricket' ? w.gameNameCricket : w.gameNameX01).toUpperCase(), col.leg + 50, y, Math.round(fs * 1.15));
      text(ctx, won, col.won, y, fit(ctx, won, '600', fs, MAN, col.fa - 130 - col.won), C[l.winner]);
      text(ctx, r[2], col.fa, y, '700 ' + fs + 'px ' + BAR, C.ink, 'right');
      text(ctx, r[3], col.fb, y, '700 ' + fs + 'px ' + BAR, C.ink, 'right');
      text(ctx, r[4], col.darts, y, '700 ' + fs + 'px ' + BAR, C.ink, 'right');
    });
    text(ctx, w.cardFooter, W / 2, footY, '600 28px ' + MAN, C.dim, 'center');
    return canvas;
  }

  /* ---------- sharing ---------- */
  function fileName(d) {
    var slug = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'player'; };
    return 'dartdraw-' + slug(d.names.a) + '-v-' + slug(d.names.b) + '-' + d.date + '.png';
  }
  function shareText(d, w) {
    var win = winnerOf(d);
    return fmt(w.shareText, { w: d.names[win], l: d.names[other(win)], s: scoreText(d), game: gameName(d, w) });
  }
  /* The picture as a PNG blob. Waits for the app's fonts so the card never falls back to a plain font. */
  function make(o) {
    var doc = o.doc, canvas = o.canvas || doc.createElement('canvas');
    var fonts = doc && doc.fonts && doc.fonts.load ? Promise.all(['700 60px "Barlow Semi Condensed"', '600 30px Manrope', '700 30px Manrope']
      .map(function (f) { return doc.fonts.load(f).catch(function () {}); })) : Promise.resolve();
    return fonts.then(function () {
      draw(canvas, o.data, o.w);
      return new Promise(function (res, rej) {
        if (!canvas.toBlob) return rej(new Error('no_blob'));
        canvas.toBlob(function (b) { if (b) res(b); else rej(new Error('no_blob')); }, 'image/png');
      });
    });
  }
  function save(o, blob) {
    var win = o.win, doc = o.doc, name = fileName(o.data), url = win.URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
    (win.setTimeout || setTimeout)(function () { try { win.URL.revokeObjectURL(url); } catch (e) { /* gone */ } }, 4000);
    return 'saved';
  }
  function canFiles(nav) { return !!(nav && nav.canShare && nav.share); }
  function touch(nav) { return !!(nav && nav.maxTouchPoints > 0); }
  function fileOf(o, blob) { try { return new o.win.File([blob], fileName(o.data), { type: 'image/png' }); } catch (e) { return null; } }
  /* The picture on screen: press and hold to save it, or (where the phone can share pictures) a Share button, which is a
     fresh tap so the Share menu is allowed to open. */
  function show(o, blob) {
    var doc = o.doc, win = o.win, nav = win.navigator || {}, url = win.URL.createObjectURL(blob), w = o.w;
    var file = canFiles(nav) ? fileOf(o, blob) : null, can = !!(file && nav.canShare({ files: [file] }));
    var el = doc.createElement('div');
    el.className = 'ddh dds-card';
    el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="ddh-veil"></div><div class="ddh-sheet"><div class="ddh-top"><span class="ddh-h">' + (w.shareHold || '') + '</span>'
      + '<button class="ddh-x" aria-label="' + (w.shareClose || 'Close') + '">✕</button></div>'
      + '<div class="ddh-body"><img alt="" class="dds-card-img" src="' + url + '">'
      + (can ? '<button class="dds-card-go">' + (w.share || 'SHARE') + '</button>' : '') + '</div></div>';
    doc.body.appendChild(el);
    var close = function () { if (el.parentNode) el.parentNode.removeChild(el); try { win.URL.revokeObjectURL(url); } catch (e) { /* gone */ } };
    el.addEventListener('click', function (e) {
      var c = e.target && e.target.className;
      if (c === 'ddh-veil' || c === 'ddh-x') close();
      else if (c === 'dds-card-go' && can) nav.share({ files: [file], text: shareText(o.data, w) }).then(close, function () { /* stays open */ });
    });
    return 'shown';
  }
  function keep(o, blob) { try { return save(o, blob); } catch (e) { return show(o, blob); } }
  /* The picture to the phone's Share menu. With o.blob (made at match over) the Share menu is asked for at once, inside the
     tap: phones refuse a share that starts after a wait. Without it, or when the phone refuses, the picture is shown to
     press and hold (or share from there with a fresh tap). A phone that can't share pictures shows it; a computer
     downloads it. A cancel, or a second tap while the menu is opening, is not an error. */
  function share(o) {
    var nav = (o.win && o.win.navigator) || {};
    if (!o.blob) {
      return make(o).then(function (blob) { return canFiles(nav) || touch(nav) ? show(o, blob) : keep(o, blob); });
    }
    var blob = o.blob, file = canFiles(nav) ? fileOf(o, blob) : null;
    if (file && nav.canShare({ files: [file] })) {
      var p;
      try { p = nav.share({ files: [file], text: shareText(o.data, o.w) }); } catch (err) { p = Promise.reject(err); }
      return Promise.resolve(p).then(function () { return 'shared'; }, function (err) {
        var n = err && err.name;
        if (n === 'AbortError' || n === 'InvalidStateError') return 'cancelled';
        return show(o, blob);
      });
    }
    return Promise.resolve(touch(nav) ? show(o, blob) : keep(o, blob));
  }

  return { cardData: cardData, lines: lines, draw: draw, make: make, share: share, fileName: fileName, shareText: shareText };
}));
