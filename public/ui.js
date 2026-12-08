/* ui.js: small interactions for the public pages (the non-rendering half of the old site.js).
 * Content is rendered on the server now; this file only wires behaviour. Load before motion.js.
 *
 *   .menu-btn + #nav         phone menu toggle (aria-expanded), closes after a link tap
 *   .toast                   window.say(msg) shows a status message for 2.4s
 *   [data-copy="digits"]     copies the value to the clipboard and toasts "No. akaun disalin: ..."
 *                            (motion.js swaps the label to data-copied)
 *   .give-bar                hidden (.is-hidden) while .hero .actions / .poster .actions are on screen
 *   #chart .bar-col          spending readout (#ro-year, #ro-amt, #ro-type) on hover/focus/click,
 *                            #chart-prev / #chart-next step through bars, #chart-scroll scrolls to it
 *   [data-tier="Name"] + #kat  clicking a tier button preselects it in the Penaung form select;
 *                            /penaung?kat=Name preselects on load too
 *   .ajk-photo[data-initials] img  if the photo fails to load, show the initials instead
 *                            (what the old inline onerror did)
 */
(function () {
  'use strict';

  /* ---------- phone menu ---------- */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', false); }
    });
    // Escape to close lives in motion.js
  }

  /* ---------- toast ---------- */
  var toast = document.querySelector('.toast');
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(say.t);
    say.t = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }
  window.say = say;

  /* ---------- copy account number ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (!b) return;
    var v = b.getAttribute('data-copy');
    var ok = function () { say('No. akaun disalin: ' + v); };
    if (navigator.clipboard) navigator.clipboard.writeText(v).then(ok, ok); else ok();
  });

  /* ---------- phone give bar: out of the way while the hero's own actions show ---------- */
  var bar = document.querySelector('.give-bar');
  var heroActs = document.querySelector('.hero .actions, .poster .actions');
  if (bar && heroActs && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { bar.classList.toggle('is-hidden', es[0].isIntersecting); }).observe(heroActs);
  }

  /* ---------- spending chart readout ---------- */
  var chart = document.getElementById('chart');
  if (chart) {
    var roYear = document.getElementById('ro-year'), roAmt = document.getElementById('ro-amt'), roType = document.getElementById('ro-type');
    var prevBtn = document.getElementById('chart-prev'), nextBtn = document.getElementById('chart-next'), scroller = document.getElementById('chart-scroll');
    var barCols = Array.prototype.slice.call(chart.querySelectorAll('.bar-col'));
    var activeIdx = 0;
    var fmtRM = function (n) {
      return 'RM' + Number(n).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    var pickBar = function (col, shouldScroll) {
      activeIdx = barCols.indexOf(col);
      barCols.forEach(function (c) { c.classList.remove('active'); });
      col.classList.add('active');
      if (roYear) roYear.textContent = col.dataset.y;
      if (roAmt) roAmt.textContent = fmtRM(col.dataset.a);
      if (roType) roType.textContent = '(' + String(col.dataset.l || '').toLowerCase() + ')';
      if (prevBtn) prevBtn.disabled = activeIdx <= 0;
      if (nextBtn) nextBtn.disabled = activeIdx >= barCols.length - 1;
      if (shouldScroll && scroller && scroller.scrollWidth > scroller.clientWidth) {
        var target = col.offsetLeft - (scroller.clientWidth / 2) + (col.offsetWidth / 2);
        scroller.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
      }
    };

    barCols.forEach(function (col) {
      col.addEventListener('mouseenter', function () { pickBar(col, false); });
      col.addEventListener('focus', function () { pickBar(col, true); });
      col.addEventListener('click', function () { pickBar(col, true); });
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { if (activeIdx > 0) pickBar(barCols[activeIdx - 1], true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { if (activeIdx < barCols.length - 1) pickBar(barCols[activeIdx + 1], true); });

    var defCol = chart.querySelector('.bar-col.active') || barCols[barCols.length - 1];
    if (defCol) pickBar(defCol, false);
  }

  /* ---------- AJK photo: initials when the image is broken ---------- */
  var toInitials = function (im) {
    var box = im.parentElement;
    if (!box || !box.hasAttribute('data-initials')) return;
    var ini = box.getAttribute('data-initials');
    im.remove();
    box.textContent = ini;
  };
  // error does not bubble, so listen in the capture phase; also catch images that failed before this ran.
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.closest && t.closest('.ajk-photo[data-initials]')) toInitials(t);
  }, true);
  Array.prototype.forEach.call(document.querySelectorAll('.ajk-photo[data-initials] img'), function (im) {
    if (im.complete && im.naturalWidth === 0 && im.getAttribute('src')) toInitials(im);
  });

  /* ---------- Penaung tier preselect ---------- */
  var kat = document.getElementById('kat');
  if (kat) {
    var choose = function (name) {
      if (!name) return;
      for (var i = 0; i < kat.options.length; i++) {
        var o = kat.options[i];
        if ((o.value || o.text) === name || o.text === name) { kat.selectedIndex = i; kat.dispatchEvent(new Event('change', { bubbles: true })); return; }
      }
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-tier]');
      if (a) choose(a.getAttribute('data-tier'));
    });
    try { choose(new URLSearchParams(location.search).get('kat')); } catch (err) { /* old browser */ }
  }
})();
