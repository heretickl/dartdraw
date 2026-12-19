/* The scoring app's Help: a ? on every screen opens a sheet at that screen's topic, with all topics and search, and
   one-time tips per screen (spec docs/superpowers/specs/2026-12-20-scoring-help-design.md). Words: i18n/help.en.js and
   help.ms.js. The sheet and tips sit on the page, outside the zoomed game screen, so the game's size and state never change. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DDHelp = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var TIPS_KEY = 'dd-tips';
  // Screen key -> topic id. Keys come from the game screens (onHelp / onDraw) and from the app's own screens.
  var TOPIC_FOR = {
    setup: 'setup', bull: 'bull', choice: 'choice', normal: 'normal', easy: 'easy', cricket: 'cricket',
    turns: 'fix', edit: 'fix', over: 'over', bust: 'bust', checkout: 'bust', settings: 'settings',
    login: 'login', scorecard: 'scorecard', friends: 'friends', saved: 'saved'
  };

  function topics(hw, opts) {
    var on = !!(opts && opts.accounts);
    return hw.topics.filter(function (t) { return on || !t.accounts; });
  }
  function topicFor(key) { return TOPIC_FOR[key] || 'first'; }

  function search(list, query) {
    var q = String(query == null ? '' : query).trim().toLowerCase();
    if (!q) return list.slice();
    return list.filter(function (t) { return (t.title + '\n' + t.body.join('\n')).toLowerCase().indexOf(q) >= 0; });
  }

  /* Seen tips: a JSON list in localStorage, and a copy in memory for when the phone blocks storage (then each tip
     shows at most once per page load). */
  /* Seen tips: a JSON list in localStorage, and always a copy in page memory per storage, so a phone that blocks
     storage (the app's stand-in never keeps anything) still shows each tip at most once per page load. */
  var mem = typeof WeakMap === 'function' ? new WeakMap() : null, memAny = {};
  function memFor(storage) {
    if (!mem || !storage || typeof storage !== 'object') return memAny;
    var m = mem.get(storage); if (!m) { m = {}; mem.set(storage, m); } return m;
  }
  function readSeen(storage) {
    try { var a = JSON.parse(storage.getItem(TIPS_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function tipSeen(storage, key) { return !!memFor(storage)[key] || readSeen(storage).indexOf(key) >= 0; }
  function markTip(storage, key) {
    memFor(storage)[key] = true;
    var a = readSeen(storage);
    if (a.indexOf(key) < 0) a.push(key);
    try { storage.setItem(TIPS_KEY, JSON.stringify(a)); } catch (e) { /* blocked: page memory only */ }
  }
  function resetTips(storage) {
    var m = memFor(storage); Object.keys(m).forEach(function (k) { delete m[k]; });
    try { storage.removeItem(TIPS_KEY); } catch (e) { /* blocked: page memory only */ }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  /* ---------- the sheet ---------- */

  var cur = null;   // the one open sheet: { el, view, opts, close }

  function listHtml(list, hw) {
    if (!list.length) return '<p class="ddh-none">' + esc(hw.ui.noResults) + '</p>';
    return list.map(function (t) {
      return '<button class="ddh-row' + (t.id === 'first' ? ' lead' : '') + '" data-topic="' + esc(t.id) + '"><span>' + esc(t.title) + '</span><b aria-hidden="true">›</b></button>';
    }).join('');
  }
  function topicHtml(t, all, hw, inGame) {
    var rel = t.related.map(function (id) { return all.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    return '<article class="ddh-topic"><h2>' + esc(t.title) + '</h2>'
      + t.body.map(function (line) { return '<p' + (/^\d+\. /.test(line) ? ' class="step"' : '') + '>' + esc(line) + '</p>'; }).join('')
      + (rel.length ? '<p class="ddh-rel"><span>' + esc(hw.ui.related) + ':</span> ' + rel.map(function (r) {
        return '<button class="link" data-topic="' + esc(r.id) + '">' + esc(r.title) + '</button>';
      }).join('') + '</p>' : '')
      + (inGame ? '<p class="ddh-kept">' + esc(hw.ui.gameKept) + '</p>' : '') + '</article>';
  }

  // Draws the sheet's inside: the list (with search) or one topic.
  function draw() {
    var o = cur.opts, hw = o.hw, all = topics(hw, o), el = cur.el, body = el.querySelector('.ddh-body'), top = el.querySelector('.ddh-top');
    var t = cur.view && all.filter(function (x) { return x.id === cur.view; })[0];
    if (t) {
      top.innerHTML = '<button class="ddh-back">‹ ' + esc(hw.ui.allTopics) + '</button><button class="ddh-x" aria-label="' + esc(hw.ui.close) + '">✕</button>';
      body.innerHTML = topicHtml(t, all, hw, !!o.inGame);
    } else {
      top.innerHTML = '<h2 class="ddh-h">' + esc(hw.ui.open) + '</h2><button class="ddh-x" aria-label="' + esc(hw.ui.close) + '">✕</button>';
      body.innerHTML = '<input class="ddh-q" type="search" placeholder="' + esc(hw.ui.search) + '" aria-label="' + esc(hw.ui.search) + '" value="' + esc(cur.q || '') + '">'
        + '<div class="ddh-list">' + listHtml(search(all, cur.q), hw) + '</div>';
    }
    if (body.scrollTop) body.scrollTop = 0;
  }

  /* Opens Help over the page at `topic` (or All topics). One sheet at a time: opening again switches its topic.
     opts: { hw, topic, accounts, onClose, win }. Adds one history entry so the phone's Back closes it; the URL stays
     the same, so the app's own hash routing never runs. */
  function open(doc, opts) {
    closeTip();
    if (cur) { cur.opts = Object.assign({}, cur.opts, opts, { onClose: cur.opts.onClose }); cur.view = opts.topic || null; cur.q = ''; draw(); return cur.handle; }
    var win = opts.win || (typeof window !== 'undefined' ? window : null);
    var el = doc.createElement('div');
    el.className = 'ddh';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', opts.hw.ui.open);
    el.innerHTML = '<div class="ddh-veil"></div><div class="ddh-sheet"><div class="ddh-top"></div><div class="ddh-body"></div></div>';
    var pushed = false;
    function finish(viaBack) {
      if (!cur || cur.el !== el) return;
      var onClose = cur.opts.onClose;
      cur = null;
      if (win) win.removeEventListener('popstate', onPop);
      if (el.parentNode) el.parentNode.removeChild(el);
      if (pushed && !viaBack && win && win.history) win.history.back();
      if (onClose) onClose();
    }
    function onPop() { finish(true); }
    el.addEventListener('click', function (ev) {
      var t = ev.target, b = t && t.closest ? t.closest('button,.ddh-veil') : null;
      if (!b) return;
      if (b.classList.contains('ddh-veil') || b.classList.contains('ddh-x')) { finish(false); return; }
      if (b.classList.contains('ddh-back')) { cur.view = null; draw(); return; }
      var id = b.getAttribute('data-topic');
      if (id) { cur.view = id; draw(); }
    });
    el.addEventListener('input', function (ev) {
      var t = ev.target;
      if (!t || !t.classList || !t.classList.contains('ddh-q')) return;
      cur.q = t.value;
      el.querySelector('.ddh-list').innerHTML = listHtml(search(topics(cur.opts.hw, cur.opts), cur.q), cur.opts.hw);
      var none = el.querySelector('.ddh-list .ddh-none');
      if (none && none.parentNode) { /* the no-results line sits in the list */ }
    });
    var handle = { el: el, close: function () { finish(false); } };
    cur = { el: el, opts: Object.assign({}, opts), view: opts.topic || null, q: '', handle: handle };
    doc.body.appendChild(el);
    draw();
    if (win && win.history && win.history.pushState) { win.history.pushState({ ddHelp: 1 }, ''); pushed = true; }
    if (win) win.addEventListener('popstate', onPop);
    var x = el.querySelector('.ddh-x');
    if (x && x.focus) x.focus();
    return handle;
  }
  function isOpen() { return !!cur; }

  /* ---------- first-time tips ---------- */

  var tipEl = null;
  /* Shows the tip for `key` once per phone: false (nothing shown) when it was seen, has no words, or Help or another
     tip is open. opts: { key, hw, storage, onMore(key) }. Marked seen when shown, so a reload does not repeat it. */
  function tip(doc, opts) {
    var text = opts.hw.tips[opts.key];
    if (!text || cur || (tipEl && tipEl.parentNode) || tipSeen(opts.storage, opts.key)) return false;
    markTip(opts.storage, opts.key);
    var el = doc.createElement('div');
    el.className = 'ddh-tip';
    place(el, opts);
    el.setAttribute('role', 'status');
    el.innerHTML = '<p>' + esc(text) + '</p><div class="row"><button class="ddh-more">' + esc(opts.hw.ui.moreHelp) + '</button>'
      + '<button class="ddh-got">' + esc(opts.hw.ui.gotIt) + '</button></div>';
    el.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!b) return;
      closeTip();
      if (b.classList.contains('ddh-more') && opts.onMore) opts.onMore(opts.key);
    });
    doc.body.appendChild(el);
    tipEl = el;
    return true;
  }
  /* top: under the screen's header, so ? and the gear stay free; left/width: a wide screen's left column (scores),
     never over the keys on the right. Without them: the CSS place (top, centred). */
  function place(el, pos) {
    var st = el.style;
    st.top = typeof pos.top === 'number' && pos.top > 0 ? pos.top + 'px' : '';
    if (typeof pos.left === 'number' && typeof pos.width === 'number' && pos.width > 0) { st.left = pos.left + 'px'; st.width = pos.width + 'px'; st.transform = 'none'; }
    else { st.left = ''; st.width = ''; st.transform = ''; }
  }
  function placeTip(pos) { if (tipEl && tipEl.parentNode) place(tipEl, pos || {}); }
  function tipOpen() { return !!(tipEl && tipEl.parentNode); }
  function closeTip() {
    if (tipEl && tipEl.parentNode) tipEl.parentNode.removeChild(tipEl);
    tipEl = null;
  }

  return {
    topics: topics, topicFor: topicFor, search: search, tipSeen: tipSeen, markTip: markTip, resetTips: resetTips, TIPS_KEY: TIPS_KEY,
    open: open, isOpen: isOpen, esc: esc, tip: tip, closeTip: closeTip, placeTip: placeTip, tipOpen: tipOpen
  };
}));
