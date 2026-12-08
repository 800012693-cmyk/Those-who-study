/* Those Who Study — hub behaviour: theme, search, filters, reveal. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STORE = 'tws-theme';

  /* ---------------- theme ---------------- */
  var toggle = document.getElementById('theme-toggle');
  var themeMeta = document.getElementById('theme-color');

  function paint(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#0f1214' : '#f6f4ef');
    if (toggle) {
      toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      toggle.title = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    }
    if (persist) { try { localStorage.setItem(STORE, theme); } catch (e) {} }
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      paint(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }

  var scheme = window.matchMedia('(prefers-color-scheme: dark)');
  var onScheme = function (e) {
    var stored = null;
    try { stored = localStorage.getItem(STORE); } catch (err) {}
    if (!stored) paint(e.matches ? 'dark' : 'light', false);
  };
  if (scheme.addEventListener) scheme.addEventListener('change', onScheme);
  else if (scheme.addListener) scheme.addListener(onScheme);

  /* ---------------- arcade ---------------- */
  var DATA = window.__GAMES__ || [];
  var CATS = window.__CATS__ || {};
  var grid = document.getElementById('grid');
  if (!grid || !DATA.length) return;

  var search = document.getElementById('q');
  var chipBox = document.getElementById('chips');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var clearEl = document.getElementById('clear-filters');

  var catOf = {};
  Object.keys(CATS).forEach(function (cat) {
    CATS[cat].forEach(function (name) { catOf[name.toLowerCase()] = cat; });
  });

  var slug = function (s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  };

  var cards = [];
  var frag = document.createDocumentFragment();
  var order = ['Puzzle', 'Arcade', '2-player', 'Racing', 'Sports', 'Horror', 'Story', 'Potato fork', 'External'];
  var catNames = Object.keys(CATS).sort(function (a, b) {
    var ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia === -1) ia = order.length;
    if (ib === -1) ib = order.length;
    return ia - ib;
  });

  DATA.forEach(function (row) {
    var href = row[0], emoji = row[1], rawName = row[2], desc = row[3], tag = row[4];
    var name = rawName.replace(/ Self-hosted$/, '');
    var cat = catOf[name.toLowerCase()] || 'Arcade';

    var a = document.createElement('a');
    a.className = 'card';
    a.href = href;
    a.dataset.cat = cat;
    if (tag === 'e') { a.target = '_blank'; a.rel = 'noopener'; }

    var icon = document.createElement('span');
    icon.className = 'card__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = emoji;

    var body = document.createElement('span');
    body.className = 'card__body';
    var nm = document.createElement('span');
    nm.className = 'card__name';
    nm.textContent = name;
    var ds = document.createElement('span');
    ds.className = 'card__desc';
    ds.textContent = desc;
    body.append(nm, ds);

    var go = document.createElement('span');
    go.className = 'card__go';
    go.setAttribute('aria-hidden', 'true');
    go.textContent = tag === 'e' ? '\u2197' : '\u2192';

    a.append(icon, body, go);
    a.addEventListener('animationend', function () {
      a.classList.remove('is-enter');
      a.style.removeProperty('--d');
    });
    frag.appendChild(a);

    cards.push({
      el: a,
      cat: cat,
      hay: (name + ' ' + desc + ' ' + cat).toLowerCase()
    });
  });
  grid.appendChild(frag);

  var statEl = document.getElementById('stat-games');
  if (statEl) statEl.textContent = cards.length;

  /* chips */
  var chipEls = [];
  function addChip(label, value) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = label;
    b.setAttribute('aria-pressed', 'false');
    b.dataset.value = value;
    b.addEventListener('click', function () {
      state.cat = value;
      apply(true);
      syncHash();
    });
    chipBox.appendChild(b);
    chipEls.push(b);
  }
  addChip('All', '');
  catNames.forEach(function (c) { addChip(c, c); });

  var state = { cat: '', q: '' };

  function matches(card) {
    if (state.cat && card.cat !== state.cat) return false;
    var term = state.q.trim().toLowerCase();
    if (term && card.hay.indexOf(term) === -1) return false;
    return true;
  }

  var frame = 0;
  function apply(animate) {
    var shown = [];
    for (var i = 0; i < cards.length; i++) {
      var ok = matches(cards[i]);
      cards[i].el.hidden = !ok;
      if (ok) shown.push(cards[i]);
    }

    chipEls.forEach(function (chip) {
      chip.setAttribute('aria-pressed', chip.dataset.value === state.cat ? 'true' : 'false');
    });

    if (countEl) countEl.textContent = shown.length + (shown.length === 1 ? ' game' : ' games');
    if (emptyEl) emptyEl.classList.toggle('is-shown', shown.length === 0);

    if (!animate || reduce.matches) {
      for (var j = 0; j < cards.length; j++) cards[j].el.classList.remove('is-enter');
      return;
    }

    /* stagger only what is on screen; the rest stay settled */
    var head = shown.slice(0, 28);
    head.forEach(function (card, idx) {
      card.el.classList.remove('is-enter');
      card.el.style.setProperty('--d', Math.min(idx * 22, 330) + 'ms');
    });
    for (var k = 28; k < shown.length; k++) shown[k].el.classList.remove('is-enter');

    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(function () {
      frame = requestAnimationFrame(function () {
        head.forEach(function (card) { card.el.classList.add('is-enter'); });
        frame = 0;
      });
    });
  }

  /* ---------------- shareable hash ---------------- */
  var hashTimer = 0;
  function syncHash() {
    var parts = [];
    if (state.cat) parts.push('cat=' + encodeURIComponent(slug(state.cat)));
    if (state.q.trim()) parts.push('q=' + encodeURIComponent(state.q.trim()));
    var next = '#arcade' + (parts.length ? '?' + parts.join('&') : '');
    if (location.hash === next) return;
    clearTimeout(hashTimer);
    hashTimer = setTimeout(function () {
      try { history.replaceState(null, '', next); } catch (e) { location.hash = next; }
    }, 160);
  }

  /* Returns true when the hash points at the arcade. Section anchors such as
     #calculus are left alone; a bare #arcade clears the filter. */
  function readHash() {
    var h = location.hash.replace(/^#/, '');
    if (!h) return false;
    if (h.indexOf('arcade') !== 0 && h.indexOf('=') === -1) return false;

    state.cat = '';
    state.q = '';
    if (search) search.value = '';

    var qs = h.indexOf('?') > -1 ? h.slice(h.indexOf('?') + 1) : (h === 'arcade' ? '' : h);
    if (qs) {
      var params = new URLSearchParams(qs);
      var cat = params.get('cat');
      var term = params.get('q');
      if (cat) {
        var hit = catNames.filter(function (c) { return slug(c) === cat; })[0];
        if (hit) state.cat = hit;
      }
      if (term) {
        state.q = term;
        if (search) search.value = term;
      }
    }
    return h.indexOf('arcade') === 0;
  }

  if (search) {
    search.placeholder = 'Search ' + cards.length + ' games';
    search.addEventListener('input', function () {
      state.q = search.value;
      if (!frame) frame = requestAnimationFrame(function () { frame = 0; apply(true); });
      syncHash();
    });
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && search.value) {
        e.preventDefault();
        search.value = '';
        state.q = '';
        apply(true);
        syncHash();
      }
    });
  }

  if (clearEl) {
    clearEl.addEventListener('click', function () {
      state.cat = '';
      state.q = '';
      if (search) search.value = '';
      apply(true);
      syncHash();
      if (search) search.focus();
    });
  }

  var deepLinked = readHash();
  apply(true);

  /* A shared #arcade?cat=... link should land on the arcade, not the hero. */
  if (deepLinked && location.hash.indexOf('?') > -1) {
    var arcadeSection = document.getElementById('arcade');
    if (arcadeSection) {
      try {
        arcadeSection.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
      } catch (e) {
        arcadeSection.scrollIntoView();
      }
    }
  }
  /* Drop a filter the URL cannot honour, so the address bar never lies. */
  if (deepLinked) syncHash();

  window.addEventListener('hashchange', function () {
    var before = state.cat + '\u0000' + state.q;
    var linked = readHash();
    if (state.cat + '\u0000' + state.q !== before) apply(true);
    if (linked) syncHash();
  });

  /* Navigation fade: a plain left-click on a same-origin card fades the page
     out for 140 ms before the next document loads. Modifier clicks, new-tab
     cards and reduced-motion visitors navigate exactly as before. */
  grid.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a.card') : null;
    if (!a || e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || root.classList.contains('is-leaving')) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (reduce.matches) return;
    e.preventDefault();
    root.classList.add('is-leaving');
    setTimeout(function () { location.href = a.href; }, 150);
  });

  window.addEventListener('pageshow', function () {
    root.classList.remove('is-leaving');
  });
})();
