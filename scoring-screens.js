/* The scoring screens, shared by casual play and (later) the tournament scoring page (spec
   docs/superpowers/specs/2026-11-03-casual-play-design.md; approved screens in docs/design/screens-yours/). Each screen is
   an HTML string built from the model's view() (scoring-model.js), so it is the same in a browser and in the tests. Every
   word comes in from the page (opts.words); every name is escaped. Taps are data-act="<action>" (+ data-v="<value>"),
   handled by one listener in mount().

   Screens are drawn at the approved 660px width; mount() scales them to the phone with CSS zoom. Side 'a' is blue, 'b'
   gold. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DDScreens = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var QUICK = [26, 41, 45, 60, 85, 100, 121, 140, 180];

  function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /* "LEG {n} WON" + {n:3} -> "LEG 3 WON". Values are put in as given: escape the result, not the values. */
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] !== undefined && o[k] !== null ? String(o[k]) : m; }); }
  function other(s) { return s === 'a' ? 'b' : 'a'; }
  function up(s) { return String(s || '').toUpperCase(); }
  function act(a, v) { return ' data-act="' + a + '"' + (v !== undefined ? ' data-v="' + esc(v) + '"' : ''); }

  var ICON = {
    back: '<svg viewBox="0 0 30 36" width="30" height="36" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5L8 18l12 13"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    del: '<svg viewBox="0 0 32 24" width="34" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M10 3h19v18H10L2 12z"/><path d="M15 8l8 8M23 8l-8 8"/></svg>',
    undo: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v6h6"/><path d="M5 15a8 8 0 1 0 2-8.5L4 10"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    darts: '<svg viewBox="0 0 60 44" width="60" height="44" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g><path d="M4 40L14 30" stroke-width="2.5"/><path d="M13 31L24 20" stroke-width="5.5"/><path d="M24 20L32 12" stroke-width="2.5"/><path d="M30 14l2-11 4 4zM30 14l11-2-4-4z"/></g><g transform="translate(16 2)"><path d="M4 40L14 30" stroke-width="2.5"/><path d="M13 31L24 20" stroke-width="5.5"/><path d="M24 20L32 12" stroke-width="2.5"/><path d="M30 14l2-11 4 4zM30 14l11-2-4-4z"/></g></svg>',
    shuffle: '<svg viewBox="0 0 24 20" width="46" height="38" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h3.5c4 0 6.5 10 11 10H21"/><path d="M2 15h3.5c1.7 0 3-1.7 4.2-4"/><path d="M12.3 9c1.2-2.3 2.5-4 4.2-4H21"/><path d="M18 2l3 3-3 3M18 12l3 3-3 3"/></svg>',
    target: '<svg viewBox="0 0 112 112" width="112" height="112" fill="none"><circle cx="50" cy="62" r="40" stroke="#ffc61a" stroke-width="11"/><circle cx="50" cy="62" r="20" stroke="#ffc61a" stroke-width="9"/><circle cx="50" cy="62" r="6" fill="#ffc61a"/><path d="M52 60L92 20" stroke="#ffc61a" stroke-width="6" stroke-linecap="round"/><path d="M86 12l14-2-2 14-8 2zM84 30l12 0" stroke="#ffc61a" stroke-width="5" stroke-linejoin="round"/></svg>'
  };

  /* ---------- pieces every screen uses ---------- */

  /* slim: one line, "DARTDRAW · <game line>", for the compact sideways screen's left column (owner 2026-11-07) */
  function header(o, slim) {
    var h = o.header || {};
    var ttl = slim ? '<div class="ttl"><div class="t1">' + esc([h.title, h.line3 || h.line2].filter(Boolean).join(' · ')) + '</div></div>'
      : '<div class="ttl"><div class="t1">' + esc(h.title) + '</div><div class="t2">' + esc(h.line2) + '</div>'
      + (h.line3 ? '<div class="t3">' + esc(h.line3) + '</div>' : '') + '</div>';
    return '<header class="dds-hd' + (slim ? ' slim' : '') + (o.onHelp ? ' hq' : '') + '">'
      + '<button class="ic back"' + act('back') + ' aria-label="' + esc(o.words.back) + '">' + ICON.back + '</button>'
      + ttl
      + '<div class="rt">' + (o.pill ? '<span class="pill">' + esc(o.pill) + '</span>' : '')
      + helpQ(o)
      + '<button class="ic gear"' + act('gear') + ' aria-label="' + esc(o.words.settings) + '">' + ICON.gear + '</button></div>'
      + '</header>';
  }

  /* The ? that opens Help (spec 2026-12-20-scoring-help-design.md): only where the page passes opts.onHelp. */
  function helpQ(o) {
    return o.onHelp ? '<button class="ic helpq"' + act('help') + ' aria-label="' + esc(o.words.help) + '">?</button>' : '';
  }
  function helpLink(o) {
    return o.onHelp ? '<button class="link helpl"' + act('help') + '>' + esc(o.words.help) + '</button>' : '';
  }

  function cardScore(v, s) {
    if (v.cricket) return v.cricket.points[s];
    var l = v.sides[s].left;
    return l === null ? '' : l;
  }
  function cards(v, o) {
    var dots = '';
    v.legs.forEach(function (l) { dots += '<i class="dot side-' + l.winner + '"></i>'; });
    if (!v.winner) dots += '<i class="dot now"></i>';
    function card(s) {
      return '<button class="card side-' + s + (v.throwing === s ? ' on' : '') + '"' + act('turns', s) + '>'
        + '<span class="nm">' + esc(up(v.sides[s].name)) + '</span><span class="sc">' + esc(cardScore(v, s)) + '</span></button>';
    }
    return '<section class="dds-cards">' + card('a')
      + '<div class="legs"><span class="lb">' + esc(o.words.legs) + '</span>'
      + '<span class="ls"><b class="la">' + v.legsWon.a + '</b>-<b class="lb2">' + v.legsWon.b + '</b></span>'
      + '<span class="dots">' + dots + '</span></div>'
      + card('b') + '</section>';
  }

  /* 01 only: Normal Mode (turn total) or Easy Mode (dart by dart), one tap away under the score cards (owner 2026-11-04) */
  function modeSwitch(v, o) {
    if (v.game !== 'x01') return '';
    var mode = o.mode || 'total';
    return '<section class="modesw">' + [['total', o.words.modeTotal], ['darts', o.words.modeDarts]].map(function (x) {
      return '<button class="' + (mode === x[0] ? 'on' : '') + '"' + act('mode', x[0]) + '>' + esc(x[1]) + '</button>';
    }).join('') + '</section>';
  }

  function pop(side, inner, cls) {
    return '<div class="veil"></div><div class="pop side-' + side + (cls ? ' ' + cls : '') + '" role="dialog">' + inner + '</div>';
  }

  /* ---------- x01, turn total ---------- */

  // six rows on a wide screen in turn total, where the left column has the room (owner 2026-11-04); three elsewhere
  function last3(v, o, six) {
    var list = six && v.last6 ? v.last6 : v.last3, size = six && v.last6 ? 6 : 3;
    var rows = list.map(function (r, i) {
      return '<div class="row' + (i === 0 ? ' new' : '') + '"><span>' + (r.a === null ? '' : r.a) + '</span><span>' + r.n + '</span><span>'
        + (r.b === null ? '' : r.b) + '</span></div>';
    }).join('');
    for (var k = list.length; k < size; k++) rows += '<div class="row blank"><span></span><span></span><span></span></div>';   // the panel keeps its size
    return '<section class="last3' + (size === 6 ? ' six' : '') + '"><div class="ttl">' + esc(size === 6 ? o.words.lastScores6 || o.words.lastScores : o.words.lastScores) + '</div>'
      + '<div class="hd"><span>' + esc(up(v.sides.a.name)) + '</span><span>#</span><span>' + esc(up(v.sides.b.name)) + '</span></div>'
      + rows + '</section>';
  }

  /* The turn-limit counter (spec 2026-12-20): "TURN 3 OF 20", "EXTRA TURN" in sudden death, '' with no limit. */
  function turnTag(v, w) { return !v.limit ? '' : v.limit.extra ? w.extraTurn : fmt(w.turnOf, { n: v.limit.turn, of: v.limit.of }); }
  /* Who throws, with the counter first so a long name is cut, never the counter. */
  function whoText(v, w, s) { var t = turnTag(v, w), n = fmt(w.toThrow, { name: up(v.sides[s].name) }); return t ? t + ' · ' + n : n; }
  /* The checkout route for the thrower, when hints are on (view.hint). */
  function hintLine(v) { return v.hint && v.hint.length ? '<div class="hint">' + esc(v.hint.join(' • ')) + '</div>' : ''; }

  /* The score being typed, in a box above the keypad in the thrower's colour, with what it leaves (owner 2026-11-04,
     option C: not on the button). */
  function entryBox(v, o) {
    var s = v.throwing, typed = o.typed || '', left = v.sides[s].left, after = typed ? left - Number(typed) : null;
    // A refused total keeps its number and says why in the leaves slot, so nothing on the screen moves (owner 2026-11-07).
    if (o.err) return '<section class="entry bad side-' + s + '"><span class="who">' + esc(up(v.sides[s].name)) + '</span><span class="val">' + esc(typed) + '</span><span class="lv">'
      + esc(o.words['err_' + o.err] || o.words.err_invalid) + '</span></section>';
    return '<section class="entry side-' + s + '"><span class="who">' + esc(up(v.sides[s].name)) + '</span><span class="val">' + esc(typed) + '</span><span class="lv">'
      + (after !== null && after >= 0 ? esc(o.words.leaves) + ' <b>' + after + '</b>' : typed ? '' : esc(turnTag(v, o.words))) + '</span></section>';
  }

  function totalPad(v, o) {
    var q = QUICK.map(function (n) { return '<button class="q' + (n === 180 ? ' gold' : '') + '"' + act('quick', n) + '>' + n + '</button>'; });
    var digit = function (n) { return '<button class="k"' + act('digit', n) + '>' + n + '</button>'; };
    var typed = o.typed || '';
    return hintLine(v) + '<section class="quick"><div class="r1">' + q.slice(0, 5).join('') + '</div><div class="r2">' + q.slice(5).join('') + '</div></section>'
      + entryBox(v, o) + '<section class="pad">'
      + digit(1) + digit(2) + digit(3) + '<button class="k"' + act('del') + '>' + ICON.del + '</button>'
      + digit(4) + digit(5) + digit(6) + '<button class="k undo"' + act('undo') + '>' + ICON.undo + '<span>' + esc(o.words.undo) + '</span></button>'
      + digit(7) + digit(8) + digit(9) + '<button class="k bust"' + act('bust') + '>' + esc(o.words.bust) + '</button>'
      + '<button class="k zero"' + act('digit', 0) + '>0</button>'
      + '<button class="go"' + act('submit') + (typed ? '' : ' disabled') + '>' + ICON.check + '<span>' + esc(o.words.enter) + '</span></button>'
      + '</section>';
  }
  /* Normal Mode on a phone on its side (owner 2026-11-07, approved mockup): [the typed score, under the cards; all 9
     quick scores in one row, the digits 5 wide, and one row of del / Undo / No score / Enter]. No Last 6 table: the
     keys need the room to stay about 44px on the phone. The same taps as totalPad. */
  function totalPadCompact(v, o) {
    var q = QUICK.map(function (n) { return '<button class="q' + (n === 180 ? ' gold' : '') + '"' + act('quick', n) + '>' + n + '</button>'; });
    var digit = function (n) { return '<button class="k"' + act('digit', n) + '>' + n + '</button>'; };
    var typed = o.typed || '';
    return [hintLine(v) + entryBox(v, o),
      '<section class="quick"><div class="r1">' + q.join('') + '</div></section>'
      + '<section class="pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(digit).join('') + '</section>'
      + '<section class="padb"><button class="k"' + act('del') + '>' + ICON.del + '</button>'
      + '<button class="k undo"' + act('undo') + '>' + ICON.undo + '<span>' + esc(o.words.undo) + '</span></button>'
      + '<button class="k bust"' + act('bust') + '>' + esc(o.words.bust) + '</button>'
      + '<button class="go"' + act('submit') + (typed ? '' : ' disabled') + '>' + ICON.check + '<span>' + esc(o.words.enter) + '</span></button></section>'];
  }

  function whichDart(v, o) {
    var s = v.throwing, w = o.words, p = v.pending;
    var btns = [1, 2, 3].map(function (k) {
      var ok = p.choices.indexOf(k) >= 0;
      return '<button class="fd' + (ok ? '' : ' off') + '"' + (ok ? act('finish', k) : ' disabled') + '><b>' + esc(w['dart' + k]) + '</b><span>'
        + esc(ok ? w.dartWord : w.notPossible) + '</span></button>';
    }).join('');
    return pop(s, '<span class="pill won">' + esc(fmt(w.legWon, { n: v.leg + 1 })) + '</span>'
      + '<div class="who">' + esc(up(v.sides[s].name)) + '</div><div class="sub">' + esc(w.checkedOut) + '</div>'
      + '<div class="big">' + p.score + '</div><h2>' + esc(w.whichDart) + '</h2><div class="fds">' + btns + '</div>'
      + '<button class="ghost"' + act('cancel') + '>' + esc(w.notCheckout) + '</button>' + helpLink(o), 'finish');
  }

  function bustAsk(v, o) {
    var s = v.throwing, w = o.words;
    return pop(s, '<h2>' + esc(w.bustTitle) + '</h2><p>' + esc(fmt(w.bustText, { name: v.sides[s].name, left: v.sides[s].left, score: o.asked })) + '</p>'
      + '<div class="two"><button class="dk"' + act('cancel') + '>' + esc(w.cancel) + '</button>'
      + '<button class="red"' + act('confirmBust') + '>' + esc(w.bustYes) + '</button></div>' + helpLink(o), 'bustq');
  }

  /* ---------- darts ---------- */

  /* A dart's name: 20, D20, T20, 25, BULL, or – for a miss. */
  function dartName(d, w) {
    if (!d) return '–';
    if (d.n === 0) return (w && w.missShort) || 'M'; // a missed dart; '–' is a dart not thrown yet
    if (d.n === 25) return d.m === 2 ? w.bull : '25';
    return (d.m === 3 ? 'T' : d.m === 2 ? 'D' : '') + d.n;
  }
  function shown(cur, w) { return [0, 1, 2].map(function (i) { return dartName(cur[i], w); }).join(' • '); }
  // noShown: the darts line is shown in a THIS TURN box instead (upright Cricket), so the bar is only UNDO and ENTER.
  function dartsBar(o, noShown) {
    var w = o.words, cur = o.cur || [];
    return '<section class="dbar' + (noShown ? ' two' : '') + '"><button class="dk undo"' + act('undo') + '>' + ICON.undo + '<span>' + esc(w.undo) + '</span></button>'
      + (noShown ? '' : '<div class="shown">' + esc(!cur.length && o.turnTag ? o.turnTag : shown(cur, w)) + '</div>')
      + '<button class="red enter"' + act('enter') + (cur.length ? '' : ' disabled') + '>' + ICON.check + '<span>' + esc(w.enter) + '</span></button></section>';
  }

  function x01Darts(v, o) { return x01DartsParts(v, o).join(''); }
  /* The THIS TURN box: who throws, what the darts keyed so far add up to and leave, and the three dart slots. */
  function turnBox(v, o) {
    var w = o.words, cur = o.cur || [], s = v.throwing;
    var scored = cur.reduce(function (t, d) { return t + d.n * d.m; }, 0), after = v.sides[s].left - scored;
    // below 0, 1 left, or 0 not on a double is a bust: say NO SCORE rather than a minus number (owner 2026-11-04)
    var busted = after < 0 || after === 1 || (after === 0 && cur[cur.length - 1].m !== 2);
    var slots = [0, 1, 2].map(function (i) {
      return '<div class="slot' + (i === cur.length ? ' now' : '') + '"><span>' + esc(fmt(w.dartN, { n: i + 1 })) + '</span><b>' + esc(dartName(cur[i], w)) + '</b></div>';
    }).join('');
    return '<section class="panel turnp"><div class="ttl">' + esc(w.thisTurn) + '</div>'
      + '<div class="line"><span class="who">' + esc(whoText(v, w, s)) + '</span><span class="scored">' + esc(fmt(w.scoredSoFar, { n: scored })) + '</span><span class="after">' + (busted ? esc(w.bust) : esc(w.leftAfter) + ' ' + after) + '</span></div>'
      + '<div class="slots">' + slots + '</div>' + hintLine(cur.length && o.hintFor ? { hint: o.hintFor(after, 3 - cur.length) } : v) + '</section>';
  }
  /* Upright Cricket's THIS TURN box (owner 2026-12-20): who throws and the three darts, under the names and scores. */
  function cricketTurnBox(v, o) {
    var w = o.words, cur = o.cur || [];
    var slots = [0, 1, 2].map(function (i) {
      return '<div class="slot' + (i === cur.length ? ' now' : '') + '"><span>' + esc(fmt(w.dartN, { n: i + 1 })) + '</span><b>' + esc(dartName(cur[i], w)) + '</b></div>';
    }).join('');
    return '<section class="panel turnp cturnp"><div class="ttl">' + esc(w.thisTurn) + '</div>'
      + '<div class="line"><span class="who">' + esc(whoText(v, w, v.throwing)) + '</span></div>'
      + '<div class="slots">' + slots + '</div></section>';
  }
  function multsRow(o) {
    var w = o.words, mult = o.mult || 1;
    return '<section class="mults">' + [[1, w.single], [2, w.double], [3, w.treble]].map(function (x) {
      return '<button class="' + (mult === x[0] ? 'on' : '') + '"' + act('mult', x[0]) + '>' + esc(x[1]) + '</button>';
    }).join('') + '</section>';
  }
  function numberKeys() {
    var grid = '';
    for (var n = 1; n <= 20; n++) grid += '<button class="k"' + act('dart', n) + '>' + n + '</button>';
    return grid + '<button class="k"' + act('dart', 25) + '>25</button>';
  }
  /* [what this turn has scored, the keys]: one above the other on a phone, side by side on a wide screen */
  function x01DartsParts(v, o) {
    var w = o.words;
    var grid = numberKeys() + '<button class="k sm"' + act('dart', 'bull') + '>' + esc(w.bull) + '</button>'
      + '<button class="k sm"' + act('miss') + '>' + esc(w.miss) + '</button><button class="k del2"' + act('del') + '>' + ICON.del + '</button>';
    // the last 3 scores stay on screen, as in turn total (owner 2026-11-04), and the darts keyed so far add up as they go
    return [last3(v, o) + turnBox(v, o), multsRow(o) + '<section class="grid">' + grid + '</section>' + dartsBar(o)];
  }
  /* Easy Mode on a phone on its side (owner 2026-11-07, approved mockup): [This turn under the cards; Single / Double /
     Treble, the numbers 7 wide, and one row of Bull / Miss / del / Undo / Enter]. No Last 3 table, and the
     slots show the darts, so there is no darts bar. The same taps as x01DartsParts. */
  function x01DartsCompact(v, o) {
    var w = o.words, cur = o.cur || [];
    return [turnBox(v, o), multsRow(o) + '<section class="grid">' + numberKeys() + '</section>'
      + '<section class="cwbar"><button class="k sm"' + act('dart', 'bull') + '>' + esc(w.bull) + '</button>'
      + '<button class="k sm"' + act('miss') + '>' + esc(w.miss) + '</button><button class="k"' + act('del') + '>' + ICON.del + '</button>'
      + '<button class="k undo"' + act('undo') + '>' + ICON.undo + '<span>' + esc(w.undo) + '</span></button>'
      + '<button class="red enter"' + act('enter') + (cur.length ? '' : ' disabled') + '>' + ICON.check + '<span>' + esc(w.enter) + '</span></button></section>'];
  }

  function cricketPad(v, o) { return cricketParts(v, o).join(''); }
  /* [the board, the darts bar]. missLeft (a phone on its side): MISS sits above the darts bar instead of under the
     board, so the board's 7 rows have the column's whole height and stay about 44px (owner 2026-11-07). */
  function cricketParts(v, o, missLeft) {
    var w = o.words, rows = '';
    function marks(n, side) {
      var k = Math.min(3, n), out = '';
      for (var i = 0; i < 3; i++) out += '<i class="mk' + (i < k ? ' on' : '') + '"></i>';
      return '<div class="m' + side + (n >= 3 ? ' closed' : '') + '">' + out + '</div>';
    }
    v.cricket.numbers.forEach(function (r) {
      var dead = r.closedBoth, label = r.n === 25 ? w.bull : String(r.n);
      var key = function (cls, m, text) {
        if (dead || (r.n === 25 && m === 3)) return '<span class="dt ' + cls + (r.n === 25 && m === 3 ? ' none' : '') + '">' + esc(text) + '</span>';
        return '<button class="dt ' + cls + '"' + act('dart', r.n + ':' + m) + '>' + esc(text) + '</button>';
      };
      rows += '<div class="crow' + (dead ? ' dead' : '') + '">' + marks(r.a, 'a') + key('d', 2, 'D')
        + (dead ? '<span class="num">' + esc(label) + '</span>' : '<button class="num"' + act('dart', r.n + ':1') + '>' + esc(label) + '</button>')
        + key('t', 3, 'T') + marks(r.b, 'b') + '</div>';
    });
    var miss = '<button class="key miss"' + act('miss') + '>' + esc(w.miss) + '</button>';
    return ['<section class="panel cricket"><div class="chd"><span>' + esc(up(v.sides.a.name)) + '</span><span>' + esc(w.darts) + '</span><span>'
      + esc(up(v.sides.b.name)) + '</span></div>' + rows + (missLeft ? '' : miss) + '</section>', (missLeft ? miss : '') + dartsBar(o, !!o.cricketTurnBox)];
  }

  /* ---------- bulls and Choice ---------- */

  function bullButtons(v, o, sub) {
    return '<div class="closest">' + esc(o.words.whoClosest) + '</div><div class="bbtns">' + ['a', 'b'].map(function (s) {
      return '<button class="bb side-' + s + '"' + act('bull', s) + '><b>' + esc(v.sides[s].name) + '</b><span>' + esc(sub) + '</span></button>';
    }).join('') + '</div>';
  }
  /* The bull and Choice screens come in two parts, [explanation, buttons]: one after the other upright, side by side on
     a wide window (owner 2026-12-19: no screen scrolls). */
  function openingBull(v, o) {
    var w = o.words;
    return ['<section class="panel bullp"><div class="tg">' + ICON.target + '</div><div class="bt"><h3>' + esc(w.bullThrow) + '</h3><h4>' + esc(w.bullOne) + '</h4><p>'
      + esc(w.closestStarts) + '</p></div></section>', bullButtons(v, o, fmt(w.startsLeg, { n: 1 })) + '<p class="again">' + esc(w.throwAgain) + '</p>'];
  }
  function legsBox(v, o) {
    return '<div class="legs lbox"><span class="lb">' + esc(o.words.legs) + '</span><span class="ls">' + v.legsWon.a + ' - ' + v.legsWon.b + '</span></div>';
  }
  function undoRow(o) { return '<div class="undorow"><button class="dk undob"' + act('undo') + '>' + ICON.undo + '<span>' + esc(o.words.undo) + '</span></button></div>'; }
  function decidingBull(v, o, choiceDecider) {
    var w = o.words, s = v.bull.side;
    return ['<section class="decp"><div><span class="pill gold">' + esc(w.decidingLeg) + '</span><h2>' + esc(fmt(w.bullForLeg, { n: v.bull.leg + 1 })) + '</h2></div>' + legsBox(v, o) + '</section>'
      + '<section class="panel bullp"><div class="tg">' + ICON.target + '</div><div class="bt"><h3>' + esc(w.bullThrow) + '</h3><h4>'
      + esc(fmt(w.throwsFirst, { name: v.sides[s].name })) + '</h4><p>' + esc(w.lostOpening) + '</p></div></section>',
      bullButtons(v, o, choiceDecider ? w.chooses : fmt(w.startsLeg, { n: v.bull.leg + 1 })) + undoRow(o)];
  }
  /* Level after the extra turns under a turn limit (owner 2026-12-20): nearest to the bull wins the leg. */
  function tieBullScreen(v, o) {
    var w = o.words;
    return ['<section class="decp"><div><span class="pill gold">' + esc(w.suddenDeath) + '</span><h2>' + esc(fmt(w.bullForLeg, { n: v.tieBull.leg + 1 })) + '</h2></div>' + legsBox(v, o) + '</section>'
      + '<section class="panel bullp"><div class="tg">' + ICON.target + '</div><div class="bt"><h3>' + esc(w.bullThrow) + '</h3><h4>' + esc(w.tieBullTitle) + '</h4></div></section>',
      '<div class="closest">' + esc(w.whoClosest) + '</div><div class="bbtns">' + ['a', 'b'].map(function (x) {
        return '<button class="bb side-' + x + '"' + act('tieBull', x) + '><b>' + esc(v.sides[x].name) + '</b><span>' + esc(fmt(w.winsLeg, { n: v.tieBull.leg + 1 })) + '</span></button>';
      }).join('') + '</div>' + undoRow(o)];
  }
  /* The deciding leg set to Choice (approved 06c): three steps, then the closest picks "I'll start the leg" or "I'll pick
     the game", and the game is tapped below; the confirm pop-up (06d) comes up once both are picked. */
  function choiceScreen(v, o) {
    var w = o.words, by = v.choice.by, ot = other(by), pick = o.choicePick, game = o.choiceGame;
    var names = { by: v.sides[by].name, other: v.sides[ot].name }, first = v.choice.firstThrower || ot;
    var step = function (n, html) { return '<div class="step"><i>' + n + '</i><span>' + html + '</span></div>'; };
    var lit = by === 'a' ? 'blue' : 'goldb';
    var head = '<section class="decp"><div><span class="pill gold">' + esc(w.decidingLeg) + '</span><h2 class="huge">' + esc(w.choiceWord) + '</h2></div>' + legsBox(v, o) + '</section>'
      + '<section class="steps">' + step(1, esc(fmt(w.choiceStep1, { name: v.sides[first].name })))
      + step(2, esc(w.choiceStep2) + ' <b>' + esc(names.by) + '.</b>') + step(3, esc(fmt(w.choiceStep3, { name: names.by }))) + '</section>';
    var picks = '<section class="choicep"><div class="two big2">'
      + '<button class="' + (pick === 'start' ? lit : 'dk') + '"' + act('cpick', 'start') + '>' + ICON.darts + '<b>' + esc(w.illStart) + '</b><span>' + esc(fmt(w.illStartSub, { name: names.by, other: names.other })) + '</span></button>'
      + '<button class="' + (pick === 'game' ? lit : 'dk') + '"' + act('cpick', 'game') + '>' + ICON.shuffle + '<b>' + esc(w.illPick) + '</b><span>' + esc(fmt(w.illPickSub, { other: names.other })) + '</span></button></div>'
      + '<div class="two games2">'
      + '<button class="' + (game === 'x01' ? lit : 'dk') + '"' + act('cgame', 'x01') + '>' + esc(w.game501) + '</button>'
      + '<button class="' + (game === 'cricket' ? lit : 'dk') + '"' + act('cgame', 'cricket') + '>' + esc(w.gameNameCricket) + '</button></div></section>';
    picks += undoRow(o);
    if (!pick || !game) return [head, picks, ''];
    var picker = pick === 'start' ? ot : by, starter = pick === 'start' ? by : ot;
    return [head, picks, pop(starter, '<span class="pill gold">' + esc(w.decidingLeg) + '</span>'
      + '<div class="sub">' + esc(fmt(w.legScore, { n: v.choice.leg + 1, a: v.legsWon.a, b: v.legsWon.b })) + '</div>'
      + '<div class="big">' + esc(game === 'x01' ? w.game501 : w.gameCricket) + '</div>'
      + '<h2>' + esc(fmt(w.startsFirst, { name: up(v.sides[starter].name) })) + '</h2>'
      + '<p>' + esc(fmt(w.choseLine, { starter: v.sides[starter].name, picker: v.sides[picker].name, game: game === 'x01' ? w.game501 : w.gameNameCricket })) + '</p>'
      + '<div class="two"><button class="dk"' + act('cchange') + '>' + esc(w.change) + '</button><button class="blue"' + act('cgo') + '>'
      + esc(fmt(w.startLeg, { n: v.choice.leg + 1 })) + '</button></div>', 'confirm')];
  }

  /* ---------- a leg's turns, and changing one ---------- */

  function legGame(v, leg, rows) {
    var l = v.legs.filter(function (x) { return x.n === leg + 1; })[0];
    if (l) return l.game;
    var t = rows.length && (rows[0].a || rows[0].b);
    return t && t.marks !== null && t.marks !== undefined ? 'cricket' : (leg === v.leg ? v.game : 'x01');
  }
  function turnsScreen(v, o) {
    var w = o.words, leg = o.popup.leg, rows = o.turns || [], game = legGame(v, leg, rows);
    // o.lockTurns (casual.js, a logged-in game once saved or waiting to be): the result's turns are shown, not changed, so the
    // scorecard never keeps a result the screen no longer shows.
    var locked = !!(o.lockTurns && v.winner);
    var nLegs = v.winner ? v.legs.length : (v.leg !== null ? v.leg + 1 : v.legs.length);
    var tabs = '';
    for (var i = 0; i < nLegs; i++) tabs += '<button class="' + (i === leg ? 'on' : '') + '"' + act('turnsLeg', i) + '>' + esc(w.legCol) + ' ' + (i + 1) + '</button>';
    var first = rows.length ? (rows[0].a && rows[0].b ? (rows[0].a.turnId < rows[0].b.turnId ? 'a' : 'b') : (rows[0].a ? 'a' : 'b')) : null;
    if (rows.length && rows[0].a && rows[0].b) first = Number(rows[0].a.turnId.slice(1)) < Number(rows[0].b.turnId.slice(1)) ? 'a' : 'b';
    var cell = function (t) {
      if (!t) return '<span class="c dash">–</span><span class="c"></span>';
      var shownScore = game === 'cricket' ? (t.darts || []).map(function (d) { return dartName(d, w); }).join(' • ') : (t.bust ? w.bust : t.scored);
      var left = game === 'cricket' ? (t.scored ? '+' + t.scored : '') : (t.left === 0 ? w.out : t.left);
      var cls = 'c sc' + (t.bust && game !== 'cricket' ? ' bust' : '');
      if (locked) return '<span class="' + cls + '">' + esc(shownScore) + '</span><span class="c lf">' + esc(left) + '</span>';
      return '<button class="' + cls + '"' + act('edit', t.turnId) + '>' + esc(shownScore) + '</button><span class="c lf">' + esc(left) + '</span>';
    };
    // No screen scrolls (owner 2026-12-19): a long leg comes in pages, opening on the page with the latest turn. Pages are
    // counted back from the latest turn, so the last page is always full and the first one holds what is left over.
    var per = turnsPerPage(o), pages = Math.max(1, Math.ceil(rows.length / per));
    var page = typeof o.popup.page === 'number' ? Math.max(0, Math.min(pages - 1, o.popup.page)) : pages - 1;
    var end = rows.length - (pages - 1 - page) * per, shown = rows.slice(Math.max(0, end - per), end);
    var row = function (r) { return '<div class="trow"><span class="c n">' + r.turn + '</span>' + cell(r.a) + cell(r.b) + '</div>'; };
    var table = function (part) {
      return '<div class="panel tbl' + (game === 'cricket' ? ' cr' : '') + '"><div class="thd"><span>' + esc(w.turnCol) + '</span><span class="side-a">' + esc(up(v.sides.a.name)) + '</span><span class="side-b">' + esc(up(v.sides.b.name)) + '</span></div>'
        + (game === 'cricket' ? '' : '<div class="tsub"><span></span><span>' + esc(w.scoredCol) + '</span><span>' + esc(w.leftCol) + '</span><span>' + esc(w.scoredCol) + '</span><span>' + esc(w.leftCol) + '</span></div>')
        + part.map(row).join('') + '</div>';
    };
    var half = per / 2;
    var tables = o.wide ? '<div class="tcols">' + table(shown.slice(0, half)) + table(shown.slice(half)) + '</div>' : table(shown);
    var pager = pages > 1
      ? '<div class="tpager"><button class="dk earlier"' + (page > 0 ? act('turnsPage', page - 1) : ' disabled') + '>' + esc(w.earlier) + '</button><span>'
        + esc(fmt(w.turnsRange, { a: shown[0].turn, b: shown[shown.length - 1].turn, n: rows[rows.length - 1].turn }))
        + '</span><button class="dk later"' + (page < pages - 1 ? act('turnsPage', page + 1) : ' disabled') + '>' + esc(w.later) + '</button></div>'
      : '';
    var title = '<h2>' + esc(fmt(w.turnsTitle, { n: leg + 1, game: game === 'cricket' ? up(w.gameNameCricket) : w.gameNameX01 })) + '</h2>'
      + (locked ? '<p class="subl locked">' + esc(w.turnsLocked) + '</p>'
        : first ? '<p class="subl">' + esc(fmt(game === 'cricket' ? w.turnsSubCricket : w.turnsSub, { name: v.sides[first].name })) + '</p>' : '');
    return '<section class="turnsp"><div class="ttop"><div class="tabs">' + tabs + '</div><div class="tt">' + title + '</div></div>'
      + tables + '<div class="tfoot">' + pager + '<button class="dk wide back"' + act('closePop') + '>' + esc(w.backToGame) + '</button></div></section>';
  }
  /* Turns per page: what fits each layout's design height (owner 2026-12-19): one column of 8 upright, two columns of 6
     on a wide screen, two of 4 on a phone on its side. */
  function turnsPerPage(o) { return o && o.wide ? (o.compactWide ? 8 : 12) : 8; }
  function findTurn(rows, id) {
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].a && rows[i].a.turnId === id) return { side: 'a', turn: rows[i].turn, t: rows[i].a };
      if (rows[i].b && rows[i].b.turnId === id) return { side: 'b', turn: rows[i].turn, t: rows[i].b };
    }
    return null;
  }
  function editPop(v, o) {
    var w = o.words, p = o.popup, rows = o.turns || [], f = findTurn(rows, p.turnId);
    if (!f) return '';
    var game = legGame(v, p.leg, rows), eyebrow = fmt(w.editEyebrow, { n: p.leg + 1, t: f.turn, name: up(v.sides[f.side].name) });
    var err = p.error ? '<p class="err">' + esc(w['err_' + p.error] || p.error) + '</p>' : '';
    var foot = '<p class="note">' + esc(w.editNote) + '</p>' + err;
    if (game === 'cricket') {
      var cur = o.cur || [];
      var slots = [0, 1, 2].map(function (i) {
        return '<div class="slot' + (i === cur.length ? ' now' : '') + '"><span>' + esc(fmt(w.dartN, { n: i + 1 })) + '</span><b>' + esc(dartName(cur[i], w)) + '</b></div>';
      }).join('');
      var keys = [20, 19, 18, 17, 16, 15, 25].map(function (n) {
        var label = n === 25 ? w.bull : String(n);
        return '<div class="erow"><button class="key"' + act('dart', n + ':2') + '>D</button><button class="key num"' + act('dart', n + ':1') + '>' + esc(label) + '</button>'
          + (n === 25 ? '<span class="key none"></span>' : '<button class="key"' + act('dart', n + ':3') + '>T</button>') + '</div>';
      }).join('');
      return pop(f.side, '<div class="eyebrow">' + esc(eyebrow) + '</div><h2>' + esc(w.editTitleDarts) + '</h2><div class="slots">' + slots + '</div>'
        + '<div class="ekeys">' + keys + '<button class="key miss"' + act('miss') + '>' + esc(w.miss) + '</button></div>' + foot
        + '<div class="two"><button class="dk"' + act('closeEdit') + '>' + esc(w.cancel) + '</button><button class="blue"' + act('editGo') + (cur.length ? '' : ' disabled') + '>' + esc(w.changeTurn) + '</button></div>' + helpLink(o), 'edit');
    }
    var typed = o.typed || '';
    var from = f.t.bust ? w.bust : f.t.scored;
    var digit = function (n) { return '<button class="k"' + act('digit', n) + '>' + n + '</button>'; };
    return pop(f.side, '<div class="eyebrow">' + esc(eyebrow) + '</div><h2>' + esc(fmt(w.editTitle, { from: from, to: typed || '…' })) + '</h2>'
      + '<div class="val">' + esc(typed || '–') + '</div>' + foot
      + '<div class="epad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit).join('') + '<button class="k"' + act('del') + '>' + ICON.del + '</button>' + digit(0)
      + '<button class="k bust"' + act('editBust') + '>' + esc(w.bust) + '</button></div>'
      + '<div class="two"><button class="dk"' + act('closeEdit') + '>' + esc(w.cancel) + '</button><button class="' + (f.side === 'a' ? 'blue' : 'goldb') + '"' + act('editGo') + (typed ? '' : ' disabled') + '>'
      + esc(fmt(w.changeTo, { v: typed || '' })) + '</button></div>' + helpLink(o), 'edit');
  }

  /* ---------- settings ---------- */

  function gearPop(v, o) {
    var w = o.words, mode = o.mode || 'total';
    return pop(v.throwing || 'a', '<h2>' + esc(w.gearTitle) + '</h2>'
      + '<div class="seg">' + [['total', w.modeTotal], ['darts', w.modeDarts]].map(function (x) {
        return '<button class="' + (mode === x[0] ? 'on' : '') + '"' + act('mode', x[0]) + '>' + esc(x[1]) + '</button>';
      }).join('') + '</div>'
      + '<div class="optrow"><span>' + esc(w.hints) + '</span><button class="tog' + (o.hints ? ' on' : '') + '"' + act('hints') + '>' + esc(o.hints ? w.on : w.off) + '</button></div>'
      + (o.gearButtons || []).map(function (b, i) { return '<button class="dk wide"' + act('gearBtn', i) + '>' + esc(b.label) + '</button>'; }).join('')
      + (o.onHelp ? '<div class="two helprow"><button class="dk"' + act('help') + '>' + esc(w.help) + '</button>'
        + (o.onTipsAgain ? '<button class="dk"' + act('tipsAgain') + '>' + esc(o.tipsDone ? w.tipsReset : w.tipsAgain) + '</button>' : '') + '</div>' : '')
      + '<button class="blue wide"' + act('closePop') + '>' + esc(w.done) + '</button>', 'gearp');
  }

  /* ---------- the end of the match ---------- */

  function summary(v, o) {
    var w = o.words, win = v.winner, run = other(win);
    function best(s) {
      // best leg: legs finished on a checkout only (a leg won on the turn limit or the bull is not a best leg)
      var d = v.legs.filter(function (l) { return l.winner === s && (!l.endedBy || l.endedBy === 'checkout'); }).map(function (l) { return l.darts; });
      return d.length ? Math.min.apply(null, d) : null;
    }
    function card(s, cls, label) {
      var st = v.sides[s], lines = '';
      // Each stat is kept whole ("First 9 46.3" never splits); a line wraps only between stats (owner 2026-12-19).
      var line = function (t) { return '<p>' + String(t).split(' • ').map(function (x) { return '<span class="st">' + esc(x) + '</span>'; }).join(' • ') + '</p>'; };
      if (st.avg3 !== null) lines += line(fmt(w.avgLine, { avg: st.avg3, f9: st.first9 === null ? '–' : st.first9 }));
      if (st.mpr !== null) lines += line(fmt(w.mprLine, { mpr: st.mpr }));
      if (best(s) !== null) lines += line(fmt(w.bestLeg, { n: best(s) }));
      return '<div class="sc2 ' + cls + ' side-' + s + '"><span class="lbl">' + esc(label) + '</span><span class="nm">' + esc(st.name) + '</span>' + lines + '</div>';
    }
    var rows = v.legs.map(function (l) {
      var nth = w['nth' + l.finishDart] || '';
      var fin = l.endedBy === 'bull' ? w.finishBull : l.endedBy === 'limit' ? (l.game === 'cricket' ? fmt(w.finishLimitCricket, { pts: l.pointsAtEnd }) : fmt(w.finishLimitX01, { left: l.leftAtEnd }))
        : l.game === 'cricket' ? fmt(w.finishCricket, { nth: nth, number: l.finishNumber === 25 ? w.bullName : l.finishNumber })
        : fmt(w.finishX01, { nth: nth, score: l.finishScore });
      return '<div class="lrow"><span>' + l.n + '</span><span>' + esc(v.sides[l.winner].name) + '</span><span>' + esc(l.game === 'cricket' ? w.gameNameCricket : w.gameNameX01)
        + '</span><span>' + esc(fin) + '</span><span>' + l.darts + '</span></div>';
    }).join('');
    // o.savedLine: what happened to a logged-in player's game (casual.js): a line of text, or { text, label, act } with a
    // button (log in again). Guests have none.
    var sl = o.savedLine, saved = '';
    if (sl) {
      var slt = typeof sl === 'string' ? sl : sl.text;
      saved = '<div class="saved"><p>' + esc(slt) + '</p>' + (sl.act ? '<button class="dk"' + act(sl.act) + '>' + esc(sl.label) + '</button>' : '') + '</div>';
    }
    var btns = (o.summaryButtons || []).map(function (b) {
      return '<button class="' + (b.main ? 'red main' : 'dk') + '"' + act(b.act) + '>' + esc(b.label) + '</button>';
    }).join('');
    var n3 = (o.summaryButtons || []).length === 3 ? ' n3' : '';
    var top = '<div class="top">' + card(win, 'win', w.winner)
      + '<div class="legs lbox"><span class="lb">' + esc(w.legs) + '</span><span class="ls side-' + win + '">' + v.legsWon[win] + '-' + v.legsWon[run] + '</span></div>'
      + card(run, 'run', w.runnerUp) + '</div>';
    var table = '<div class="panel ltab"><h3>' + esc(w.legs) + '</h3><div class="lhd"><span>' + esc(w.legCol) + '</span><span>' + esc(w.wonByCol) + '</span><span>' + esc(w.gameCol)
      + '</span><span>' + esc(w.finishCol) + '</span><span>' + esc(w.dartsCol) + '</span></div>' + rows + '</div>';
    // A wide window: the result, the saved line and the buttons left, the legs table right (owner 2026-12-19).
    if (o.wide) return '<div class="wl"><section class="sum">' + top + saved + '<div class="btns' + n3 + '">' + btns + '</div></section></div><div class="wr">' + table + '</div>';
    return '<section class="sum">' + top + table + saved + '<div class="btns' + n3 + '">' + btns + '</div></section>';
  }

  /* ---------- the whole screen ---------- */

  function render(v, o) {
    var body = '', pops = '', p = o.popup || null, hd = o, wide = false, cw = false;
    if (p && (p.kind === 'turns' || p.kind === 'edit')) {
      body = turnsScreen(v, { words: o.words, popup: { leg: p.leg, page: p.page }, turns: o.turns, lockTurns: o.lockTurns, wide: !!o.wide, compactWide: !!o.compactWide });
      wide = !!o.wide; cw = wide && !!o.compactWide;
      if (p.kind === 'edit' && !(o.lockTurns && v.winner)) pops = editPop(v, o);
    } else if (v.winner) {
      hd = Object.assign({}, o, { pill: null });
      body = summary(v, o);
      wide = !!o.wide; cw = wide && !!o.compactWide;
    } else if (v.ask === 'bull' || v.ask === 'choice' || v.ask === 'tieBull') {
      var bp = v.ask === 'tieBull' ? tieBullScreen(v, o) : v.ask === 'choice' ? choiceScreen(v, o) : v.bull.leg === 0 ? openingBull(v, o) : decidingBull(v, o, true);
      wide = !!o.wide; cw = wide && !!o.compactWide;
      body = wide ? '<div class="wl">' + (cw ? header(o, true) : '') + bp[0] + '</div><div class="wr">' + bp[1] + '</div>' : bp[0] + bp[1];
      if (bp[2]) pops = bp[2];
    } else if (v.ask === 'turn') {
      // [left, right]: stacked on a phone; side by side on a wide screen (owner 2026-11-04), scores left, keys right.
      // A short wide window (a phone on its side) has the compact layout: the header moves into the left column, so the
      // keys on the right have the whole height (owner 2026-11-07).
      wide = !!o.wide; cw = wide && !!o.compactWide;
      var easy = (o.mode || 'total') === 'darts';
      o.turnTag = turnTag(v, o.words);
      var upCricket = v.game === 'cricket' && !wide;
      var parts = v.game === 'cricket' ? cricketParts(v, upCricket ? Object.assign({}, o, { cricketTurnBox: true }) : o, cw).reverse()
        : cw ? (easy ? x01DartsCompact(v, o) : totalPadCompact(v, o))
        : easy ? x01DartsParts(v, o) : [last3(v, o, !!o.wide), totalPad(v, o)];
      var top = (cw ? header(o, true) : '') + cards(v, o) + modeSwitch(v, o);
      body = wide ? '<div class="wl">' + top + parts[0] + '</div><div class="wr">' + parts[1] + '</div>'
        : top + (v.game === 'cricket' ? cricketTurnBox(v, o) + parts[1] + parts[0] : parts[0] + parts[1]);
      if (v.pending) pops = whichDart(v, o);
      else if (v.askBust) pops = bustAsk(v, o);
    }
    if (p && p.kind === 'gear') pops = gearPop(v, o);
    if (p && p.kind === 'confirm') {
      var gb = (o.gearButtons || [])[p.i] || {}, c = gb.confirm || {};
      pops = pop(v.throwing || 'a', '<h2>' + esc(c.title) + '</h2><p>' + esc(c.text) + '</p><div class="two"><button class="dk"' + act('closePop') + '>' + esc(o.words.cancel) + '</button><button class="red"' + act('gearYes') + '>' + esc(c.yes) + '</button></div>', 'bustq');
    }
    var turnsOpen = !!(p && (p.kind === 'turns' || p.kind === 'edit'));
    // the summary keeps the full header (MATCH OVER) on a phone on its side; the turns list has the slim one
    var head = !cw ? header(hd) : turnsOpen ? header(hd, true) : v.winner ? header(hd) : '';
    if (v.winner && !(p && (p.kind === 'turns' || p.kind === 'edit'))) {
      head = head.replace(/<div class="rt">[\s\S]*?<\/div><\/header>$/, '<div class="rt"><span class="pill over">' + esc(o.words.matchOver) + '</span>' + helpQ(o) + '</div></header>');
    }
    var compact = !wide && v.ask === 'turn' && v.game === 'x01' && (o.mode || 'total') === 'darts' && !(p && (p.kind === 'turns' || p.kind === 'edit'));
    return '<div class="dds' + (v.throwing ? ' throw-' + v.throwing : '') + (v.game ? ' g-' + v.game : '') + (compact ? ' compact' : '') + (wide ? ' wide' : '') + (cw ? ' cw' : '') + (turnsOpen ? ' turnsv' : v.winner ? ' sumv' : (v.ask === 'turn' && !v.winner ? ' play' : '')) + '">' + head + body + pops + '</div>';
  }

  /* A screen clearly wider than tall (a tablet or phone on its side, a laptop) gets the side-by-side layout. */
  function isWide() {
    if (typeof document === 'undefined' || !document.documentElement || typeof window === 'undefined') return false;
    var w = document.documentElement.clientWidth || window.innerWidth, h = window.innerHeight;
    return !!(w && h && w >= h * 1.2);
  }

  /* A wide window under 560px tall: a phone on its side, or a short laptop window. Its 501 screen has the compact
     two-column layout, so the keys stay about 44px on the phone (owner 2026-11-07). */
  var COMPACT_UNDER = 560;
  function isCompactWide() {
    return isWide() && window.innerHeight < COMPACT_UNDER;
  }

  /* The design boxes, in the screens' own pixels: every layout really fits its box at these sizes, so fit never has to
     measure what was drawn. */
  var UPRIGHT = { w: 660, h: 1232, max: 1.25 };   // 1232: 501 Easy Mode, the tallest one-column screen
  var WIDE = { w: 1280, h: 930, max: 1.5 };       // a tablet on its side, a big laptop window
  var COMPACT = { w: 1280, h: 620 };              // a phone on its side

  /* One scale per window (owner 2026-11-07): the zoom comes from the window's size only, so every screen (setup, bulls,
     Choice, 501 in both modes, Cricket, the turns list, the summary) has the same size on one window, and it changes only
     when the window does (a rotation, a resize). A screen taller than the window scrolls. The screen is stretched to the
     window's height (the keypads and cricket rows take the extra room), so there is no empty band at the bottom. The
     width is the page's own (clientWidth): a page wider than the phone makes window.innerWidth grow with it. */
  function fit(el) {
    if (!el || !el.style || typeof document === 'undefined' || !document.documentElement) return;
    var w = document.documentElement.clientWidth || (typeof window !== 'undefined' && window.innerWidth);
    if (!w) return;
    var h = typeof window !== 'undefined' && window.innerHeight;
    var sideways = !!(h && w >= h * 1.2), box = !sideways ? UPRIGHT : h < COMPACT_UNDER ? COMPACT : WIDE;
    // Rounded down to 4 places: a zoom a hair too big drew the screen 0.004px past the window, which some browsers
    // round up to a 1px scroll (Galaxy Tab upright, review 2026-12-19).
    var z = Math.floor(Math.min(box.max || Infinity, w / box.w, h ? h / box.h : Infinity) * 1e4) / 1e4;
    // Only the sideways play screen is drawn 1280 wide; the other screens keep their 660 column, centred, at the same z.
    var wideLayout = !!(el.classList && el.classList.contains('wide'));
    el.style.zoom = z;
    // Rounded down, so zoom x height never lands a fraction of a pixel past the window (that showed a needless scrollbar).
    el.style.minHeight = Math.max(box.h, h ? Math.floor(h / z) : 0) + 'px';
    // A sideways screen wider than its 1280 design (a phone on its side, a laptop) widens its layout into the room,
    // up to 1.4 times, instead of leaving black bands at the sides.
    el.style.width = wideLayout && w / z > box.w ? Math.min(Math.floor(w / z), Math.round(box.w * 1.4)) + 'px' : '';
    // The window's height in the screen's own pixels, for pop-ups fixed to the window (the turns list's).
    if (h && el.style.setProperty) el.style.setProperty('--winh', Math.floor(h / z) + 'px');
  }

  /* ---------- taps ---------- */

  /* Draws the match into root and keeps it in step with taps. Screen-only state (what is typed, the darts of this turn,
     which pop-up is open, the Choice picks) lives here; everything else is the match's. opts.onChange(match) runs after
     every tap that changed the match (the page saves it); opts.onAction(act) gets taps this file does not know (the
     page's summary buttons, back); opts.onPrefs({mode, hints}) when settings change. */
  function mount(root, match, opts) {
    var ui = { typed: '', cur: [], mult: 1, popup: null, asked: null, choicePick: null, choiceGame: null };
    var mode = opts.mode || 'total', hints = !!opts.hints, wideNow = false, compactNow = false;
    match.setHints && match.setHints(hints);

    function refresh() {
      var v = match.view();
      wideNow = isWide(); compactNow = isCompactWide();
      var o = Object.assign({}, opts, ui, { mode: mode, hints: hints, hintFor: match.hintFor, wide: wideNow, compactWide: compactNow });
      if (ui.popup && (ui.popup.kind === 'turns' || ui.popup.kind === 'edit')) o.turns = match.legTurns(ui.popup.leg);
      root.innerHTML = render(v, o);
      fit(root.firstChild);
      shrinkLine(root.querySelector('.dds-hd .t3'), 17, 11);
      shrinkLine(root.querySelector('.dds-hd.slim .t1'), 21, 14);
      if (opts.onDraw) opts.onDraw({ key: screenKey(), midTurn: ui.cur.length > 0 || ui.typed !== '', popup: ui.popup ? ui.popup.kind : null });
    }
    /* Which screen is showing, for Help's topic and the first-time tips. A pop-up wins over the screen under it. */
    function screenKey() {
      var v = match.view(), p = ui.popup;
      if (p && p.kind === 'gear') return 'settings';
      if (p && (p.kind === 'turns' || p.kind === 'edit')) return p.kind;
      if (v.pending) return 'checkout';
      if (v.askBust) return 'bust';
      if (v.winner) return 'over';
      if (v.ask === 'bull' || v.ask === 'tieBull') return 'bull';
      if (v.ask === 'choice') return 'choice';
      if (v.game === 'cricket') return 'cricket';
      return mode === 'darts' ? 'easy' : 'normal';
    }
    function changed(before) {
      if (match.events().length !== before && opts.onChange) opts.onChange(match);
    }
    function dartFrom(val) {
      if (String(val).indexOf(':') > 0) { var p = String(val).split(':'); return { n: Number(p[0]), m: Number(p[1]) }; }
      if (val === 'bull') return { n: 25, m: 2 };
      var n = Number(val);
      // 25, Bull and Miss take no Single / Double / Treble (owner 2026-11-07): 25 is always the outer bull
      if (n === 25) return { n: 25, m: 1 };
      return { n: n, m: ui.mult };
    }
    function sendTotal(n) {
      var r = match.total(n);
      ui.asked = r.code === 'ask_bust' ? n : null;
      // A total no three darts make stays typed with the reason, until the next key; anything else clears the box.
      if (r.code === 'invalid') { ui.err = 'invalid'; return; }
      ui.typed = '';
    }

    function handle(a, val) {
      // Help opens over the screen and changes nothing in it: no redraw, the typed total and keyed darts stay.
      if (a === 'help') { if (opts.onHelp) opts.onHelp(screenKey()); return; }
      var before = match.events().length, v = match.view(), editing = ui.popup && ui.popup.kind === 'edit';
      ui.err = null;
      switch (a) {
        case 'tipsAgain': ui.tipsDone = true; if (opts.onTipsAgain) opts.onTipsAgain(); break;
        case 'digit':
          if ((ui.typed + val).length <= 3 && Number(ui.typed + val) <= 180) ui.typed = ui.typed === '0' ? String(val) : ui.typed + val;
          break;
        case 'del': if (editing || mode === 'total' || v.game !== 'x01') ui.typed = ui.typed.slice(0, -1); if (!editing) ui.cur.pop(); break;
        case 'submit': if (ui.typed) sendTotal(Number(ui.typed)); break;
        case 'quick': sendTotal(Number(val)); break;
        case 'bust': ui.cur = []; ui.typed = ''; match.bust(); break;
        case 'confirmBust': match.confirmBust(); ui.asked = null; break;
        case 'cancel': match.cancelPending(); ui.asked = null; break;
        case 'finish': match.finishDart(Number(val)); break;
        case 'undo':
          if (ui.cur.length) ui.cur.pop();
          else if (ui.typed) ui.typed = '';
          else { match.undo(); ui.choicePick = null; ui.choiceGame = null; }
          break;
        case 'mult': ui.mult = Number(val); break;
        case 'dart': if (ui.cur.length < 3) { ui.cur.push(dartFrom(val)); ui.mult = 1; } break;
        case 'miss': if (ui.cur.length < 3) { ui.cur.push({ n: 0, m: 0 }); ui.mult = 1; } break;
        case 'enter': if (ui.cur.length && match.darts(ui.cur).ok) ui.cur = []; break;
        case 'bull': match.bull(val); break;
        case 'tieBull': match.tieBull(val); break;
        case 'cpick': ui.choicePick = val; break;
        case 'cgame': ui.choiceGame = val; break;
        case 'cchange': ui.choicePick = null; ui.choiceGame = null; break;
        case 'cgo': if (match.choice(ui.choicePick, ui.choiceGame).ok) { ui.choicePick = null; ui.choiceGame = null; } break;
        case 'turns': ui.popup = { kind: 'turns', leg: v.leg !== null ? v.leg : Math.max(0, v.legs.length - 1) }; ui.typed = ''; ui.cur = []; break;
        case 'turnsLeg': ui.popup = { kind: 'turns', leg: Number(val) }; break;
        case 'turnsPage': if (ui.popup && ui.popup.kind === 'turns') ui.popup.page = Number(val); break;
        case 'edit': if (opts.lockTurns && v.winner) break; ui.popup = { kind: 'edit', leg: ui.popup ? ui.popup.leg : v.leg, page: ui.popup ? ui.popup.page : undefined, turnId: val, error: null }; ui.typed = ''; ui.cur = []; break;
        case 'closeEdit': ui.popup = { kind: 'turns', leg: ui.popup.leg, page: ui.popup.page }; ui.typed = ''; ui.cur = []; break;
        case 'editBust':
        case 'editGo': {
          if (opts.lockTurns && v.winner) { ui.popup = { kind: 'turns', leg: ui.popup.leg }; ui.typed = ''; ui.cur = []; break; }
          var change = a === 'editBust' ? { bust: true } : (ui.cur.length ? { darts: ui.cur } : { score: Number(ui.typed) });
          var r = match.editTurn(ui.popup.turnId, change);
          if (r.ok) { ui.popup = { kind: 'turns', leg: ui.popup.leg, page: ui.popup.page }; ui.typed = ''; ui.cur = []; }
          else ui.popup.error = r.code;
          break;
        }
        case 'gear': ui.popup = { kind: 'gear' }; ui.tipsDone = false; break;
        case 'gearBtn': ui.popup = { kind: 'confirm', i: Number(val) }; break;
        case 'gearYes': {
          var btn = (opts.gearButtons || [])[ui.popup && ui.popup.i];
          ui.popup = null;
          if (btn && opts.onAction) { opts.onAction(btn.act); return; }
          break;
        }
        case 'mode': mode = val === 'darts' ? 'darts' : 'total'; ui.cur = []; ui.typed = ''; if (opts.onPrefs) opts.onPrefs({ mode: mode, hints: hints }); break;
        case 'hints': hints = !hints; match.setHints && match.setHints(hints); if (opts.onPrefs) opts.onPrefs({ mode: mode, hints: hints }); break;
        case 'closePop': ui.popup = null; ui.typed = ''; ui.cur = []; break;
        case 'back':
          if (ui.popup) { ui.popup = null; ui.typed = ''; ui.cur = []; break; }
          if (opts.onAction) opts.onAction('back');
          break;
        default:
          if (opts.onAction) opts.onAction(a, val);
          return;
      }
      changed(before);
      refresh();
    }

    root.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!el || el.hasAttribute('disabled')) return;
      handle(el.getAttribute('data-act'), el.getAttribute('data-v'));
    });
    // Turning the tablet or resizing the window redraws when it crosses between upright, wide and compact wide; the
    // listeners go once this screen is no longer on the page (New game draws a fresh one).
    function gone() { return root.isConnected === false; }
    if (typeof window !== 'undefined' && window.addEventListener) {
      var onResize = function () {
        if (gone()) { window.removeEventListener('resize', onResize); window.removeEventListener('orientationchange', onResize); return; }
        if (isWide() !== wideNow || isCompactWide() !== compactNow) refresh(); else fit(root.firstChild);
      };
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', onResize);
    }
    // A keyboard (laptop, tablet keyboard): digits, Backspace and Enter key a turn total or a change; Escape closes a
    // pop-up. Not while typing in a box, nor on screens without the number pad.
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('keydown', function onKey(ev) {
        if (gone()) { document.removeEventListener('keydown', onKey); return; }
        if (opts.paused && opts.paused()) return;   // Help is open over the screen
        var t = ev.target, tag = t && t.tagName ? String(t.tagName).toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        var a = keyAct(ev.key);
        if (!a) return;
        if (ev.preventDefault) ev.preventDefault();
        handle(a[0], a[1]);
      });
    }
    function keyAct(k) {
      var v = match.view(), p = ui.popup, editing = p && p.kind === 'edit';
      if (k === 'Escape') return editing ? ['closeEdit'] : p ? ['closePop'] : null;
      var x01Edit = editing && !ui.cur.length && match.legTurns && (function () {
        var rows = match.legTurns(p.leg), first = rows[0] && (rows[0].a || rows[0].b);
        return !(first && first.marks !== null && first.marks !== undefined);
      })();
      var typing = x01Edit || (!p && v.ask === 'turn' && v.game === 'x01' && mode === 'total' && !v.pending && !v.askBust);
      if (!typing) return null;
      if (/^[0-9]$/.test(k)) return ['digit', k];
      if (k === 'Backspace') return ['del'];
      if (k === 'Enter') return [editing ? 'editGo' : 'submit'];
      return null;
    }
    refresh();
    return { refresh: refresh, act: handle, setMatch: function (m) { match = m; ui = { typed: '', cur: [], mult: 1, popup: null, asked: null, choicePick: null, choiceGame: null }; match.setHints && match.setHints(hints); refresh(); } };
  }

  /* A header game line too long for its space (Choice best of 9 with a turn limit, longer BM words) shrinks its text
     1 px at a time down to minPx instead of being cut with "…" (owner 2026-12-20). */
  function shrinkLine(el, fromPx, minPx) {
    if (!el || !(el.scrollWidth > el.clientWidth + 1)) return;
    var px = fromPx;
    while (px > minPx && el.scrollWidth > el.clientWidth + 1) { px -= 1; el.style.fontSize = px + 'px'; }
  }
  return { esc: esc, fmt: fmt, render: render, mount: mount, fit: fit, shrinkLine: shrinkLine, isWide: isWide, isCompactWide: isCompactWide, turnsPerPage: turnsPerPage, dartName: dartName, QUICK: QUICK, ICON: ICON, other: other };
});
