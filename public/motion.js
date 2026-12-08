/* motion.js: reusable motion and interaction layer. Load it after site.js.
 *
 * Markup hooks (all optional, the page works without this file):
 *   data-reveal          fade and rise when the element scrolls into view
 *   data-reveal-image    clip-path image reveal on the wrapper
 *   data-stagger         children rise one after another (--i is set here)
 *   data-grow            chart whose .bar-col children grow in
 *   data-count           number that counts up to its own text ("150", "30+")
 *   data-parallax        wrapper whose direct <img> drifts on scroll (desktop)
 *   data-tabs="Label"    wrapper of [data-tab-panel] blocks, each with a [data-tab-title]
 *   data-copy            button that confirms with its data-copied label
 *
 * The hidden start states live in style.css under html.js and
 * prefers-reduced-motion: no-preference, so nothing is hidden without JS
 * or when the visitor asks for less motion.
 */
(function () {
  'use strict';
  window.__motion = true; // tells the inline head script that this file arrived

  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var wide = window.matchMedia('(min-width: 60.0625rem)');
  var hasIO = 'IntersectionObserver' in window;

  function all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function still() { return reduce.matches; }

  /* ---------- scroll reveals ---------- */
  all('[data-stagger]').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) { child.style.setProperty('--i', Math.min(i, 8)); });
  });
  all('[data-grow] .bar-col').forEach(function (col, i) { col.style.setProperty('--i', i); });

  var targets = all('[data-reveal], [data-reveal-image], [data-stagger], [data-grow]');
  function showAll() { targets.forEach(function (el) { el.classList.add('is-in'); }); }

  if (!hasIO || still()) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        // already scrolled past (page opened on an anchor): show it without waiting
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -48px 0px', threshold: 0 });
    targets.forEach(function (el) { io.observe(el); });
    if (reduce.addEventListener) reduce.addEventListener('change', function () { if (still()) showAll(); });
  }

  /* ---------- count-up figures ---------- */
  function countUp(el) {
    var text = el.textContent.trim();
    var m = /^(\D*)(\d[\d.,]*)(.*)$/.exec(text);
    if (!m) return;
    var grouped = m[2].indexOf(',') > -1;
    var target = parseFloat(m[2].replace(/,/g, ''));
    if (!isFinite(target) || target <= 0) return;
    var decimals = (m[2].split('.')[1] || '').length;
    function fmt(n) {
      var s = grouped ? n.toLocaleString('en-MY', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : n.toFixed(decimals);
      return m[1] + s + m[3];
    }
    var t0 = null, dur = 1400;
    el.textContent = fmt(0);
    function frame(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / dur);
      if (p >= 1 || still()) { el.textContent = text; return; }
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 4)));
      requestAnimationFrame(frame);
    }
    return function () { requestAnimationFrame(frame); };
  }
  if (hasIO && !still()) {
    var counters = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        counters.unobserve(e.target);
        if (e.target._run) e.target._run();
      });
    }, { threshold: 0.4 });
    all('[data-count]').forEach(function (el) {
      el._run = countUp(el); // site.js has already written the CMS value
      if (el._run) counters.observe(el);
    });
  }

  /* ---------- scroll state: header, parallax, end of page ---------- */
  var head = doc.querySelector('.site-head');
  var layers = all('[data-parallax]');
  var ticking = false;
  function parallaxOn() { return layers.length && wide.matches && fine.matches && !still(); }
  function onFrame() {
    ticking = false;
    var y = window.pageYOffset;
    if (head) head.classList.toggle('is-scrolled', y > 32);
    if (parallaxOn()) {
      var vh = window.innerHeight;
      layers.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh; // -1 above the middle of the screen, 1 below
        el.style.setProperty('--py', (Math.max(-1, Math.min(1, p)) * -16).toFixed(1) + 'px');
      });
    }
    // nothing can stay hidden at the very end of a short page
    if (window.innerHeight + y >= root.scrollHeight - 2) showAll();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (!parallaxOn()) layers.forEach(function (el) { el.style.removeProperty('--py'); });
    onScroll();
  });
  onFrame();

  /* ---------- magnetic primary buttons (mouse only, a few pixels) ---------- */
  all('.btn-gold').forEach(function (btn) {
    if (btn.closest('.give-bar')) return;
    function rest() { btn.style.removeProperty('--mx'); btn.style.removeProperty('--my'); }
    btn.addEventListener('pointermove', function (e) {
      if (!fine.matches || still() || e.pointerType !== 'mouse') return;
      var r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(1) + 'px');
      btn.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 6).toFixed(1) + 'px');
    });
    btn.addEventListener('pointerleave', rest);
    btn.addEventListener('blur', rest);
  });

  /* ---------- tabs ---------- */
  all('[data-tabs]').forEach(function (wrap, w) {
    var panels = all('[data-tab-panel]', wrap);
    if (panels.length < 2) return;
    var list = doc.createElement('div');
    list.className = 'tabs-list';
    list.setAttribute('role', 'tablist');
    if (wrap.getAttribute('data-tabs')) list.setAttribute('aria-label', wrap.getAttribute('data-tabs'));
    var tabs = panels.map(function (panel, i) {
      var title = panel.querySelector('[data-tab-title]');
      if (!panel.id) panel.id = 'tabs' + w + '-panel' + i;
      var tab = doc.createElement('button');
      tab.type = 'button';
      tab.className = 'tabs-tab';
      tab.id = panel.id + '-tab';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      var n = doc.createElement('span');
      n.className = 'n';
      n.setAttribute('aria-hidden', 'true');
      n.textContent = i + 1;
      var label = doc.createElement('span');
      label.textContent = title ? title.textContent : 'Tab ' + (i + 1);
      tab.appendChild(n);
      tab.appendChild(label);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.setAttribute('tabindex', '0');
      list.appendChild(tab);
      return tab;
    });
    function select(i, focus) {
      tabs.forEach(function (tab, k) {
        var on = k === i;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.setAttribute('tabindex', on ? '0' : '-1');
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    list.addEventListener('click', function (e) {
      var tab = e.target.closest('[role="tab"]');
      if (tab) select(tabs.indexOf(tab), false);
    });
    list.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(doc.activeElement);
      if (i < 0) return;
      var next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select((next + tabs.length) % tabs.length, true);
    });
    wrap.insertBefore(list, panels[0]);
    wrap.classList.add('is-tabs');
    select(0, false);
  });

  /* ---------- copy button: the label confirms for a moment ---------- */
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy][data-copied]');
    if (!btn || btn._label) return;
    btn._label = btn.textContent;
    btn.style.minWidth = btn.offsetWidth + 'px';
    btn.textContent = btn.getAttribute('data-copied');
    btn.classList.add('is-done');
    setTimeout(function () {
      btn.textContent = btn._label;
      btn._label = null;
      btn.classList.remove('is-done');
      btn.style.minWidth = '';
    }, 2000);
  });

  /* ---------- phone menu: Escape closes it ---------- */
  var menuBtn = doc.querySelector('.menu-btn');
  var nav = doc.getElementById('nav');
  if (menuBtn && nav) {
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { menuBtn.click(); menuBtn.focus(); }
    });
  }
})();
