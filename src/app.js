// Dr. Sharad Homoeo Clinic — progressive enhancement. With JS off every
// action is still a plain link and every fact is printed in the page; this
// file adds the live open/closed line (shown once, in the hero), copy and share, the click-to-load map,
// the mobile menu, the floating WhatsApp button and the mobile bar.
// build.mjs wraps this file in an IIFE together with src/lib/hours.mjs
// (DAY_KEYS, zonedNow, computeStatus, statusText, fmtRange …).

var cfgEl = document.getElementById('cfg');
var cfg = cfgEl ? JSON.parse(cfgEl.textContent) : null;
var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
var reduced = function () { return !!(motionQuery && motionQuery.matches); };
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

/* ---------- local preview: folder links need an explicit index.html over file:// ---------- */
if (location.protocol === 'file:') {
  $$('a[href]').forEach(function (a) {
    var h = a.getAttribute('href');
    var i = h.indexOf('#');
    var p = i > -1 ? h.slice(0, i) : h;
    if (p && /\/$/.test(p) && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(p)) a.setAttribute('href', p + 'index.html' + (i > -1 ? h.slice(i) : ''));
  });
}

/* ---------- live status, always computed in the clinic's time zone (Asia/Kolkata) ---------- */
function nowInClinic() {
  // ?now=YYYY-MM-DDTHH:MM (Indian time) previews any moment, e.g. ?now=2026-12-13T21:45 — only when the page is
  // opened from the folder (file://), so a shared live link can never show a made-up "Open now".
  var m = location.protocol === 'file:' && /[?&]now=(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/.exec(location.search);
  var d = m ? new Date(m[1] + ':00+05:30') : new Date();
  return isNaN(d.getTime()) ? new Date() : d; // a malformed ?now= falls back to the real time
}
function paintStatus() {
  if (!cfg) return;
  var now = zonedNow(nowInClinic(), cfg.hours.timezone);
  var st = computeStatus(cfg.hours.weekly, now, cfg.hours.closingSoonMinutes);
  var text = statusText(st, cfg);
  var cut = text.indexOf(' · ');
  var main = cut > 0 ? text.slice(0, cut) : text;
  var sub = cut > 0 ? text.slice(cut + 3) : '';
  $$('[data-status]').forEach(function (el) {
    el.setAttribute('data-state', st.state);
    $('b', el).textContent = main;
    $('.sd', el).textContent = sub;
  });
  // The hours are printed once, in the Visit table: mark today's row there.
  var key = DAY_KEYS[now.day];
  $$('.hrs tbody tr').forEach(function (tr) {
    tr.classList.toggle('is-today', (' ' + tr.getAttribute('data-days') + ' ').indexOf(' ' + key + ' ') > -1);
  });
}
// Never let the status line stop the rest of this file: if it throws (an old browser without Intl
// time-zone support, an odd ?now= value ...), the printed hours stay and every other control still works.
function safePaint() { try { paintStatus(); } catch (e) { /* keep the printed hours */ } }
safePaint();
setInterval(safePaint, 30000);
// Phones freeze timers in background tabs: repaint as soon as the page is visible again.
document.addEventListener('visibilitychange', function () { if (!document.hidden) safePaint(); });

/* ---------- toast (aria-live) ---------- */
var toastEl = $('.toast');
var toastTimer;
function toast(msg, isError) {
  if (!toastEl) return;
  var span = $('span', toastEl);
  span.textContent = '';
  toastEl.classList.toggle('err', !!isError);
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  // Set the text a moment later so screen readers also announce a repeated message; never break a phone number.
  setTimeout(function () { span.textContent = msg.replace(/(\+\d{2}) (\d{5}) (\d{5})/g, '$1\u00a0$2\u00a0$3'); }, 50);
  toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, isError ? 9000 : 3200);
}
if (toastEl) toastEl.addEventListener('click', function () { clearTimeout(toastTimer); toastEl.classList.remove('show'); });

/* ---------- copy: Clipboard API -> execCommand fallback -> toast with the value ---------- */
function legacyCopy(text) {
  var active = document.activeElement;
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.setAttribute('aria-hidden', 'true');
  ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;';
  document.body.appendChild(ta);
  ta.select();
  try { ta.setSelectionRange(0, text.length); } catch (e) { /* older iOS */ }
  var ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  document.body.removeChild(ta);
  // Selecting the textarea moved focus; give it back to the button the visitor pressed.
  if (active && active.focus) { try { active.focus({ preventScroll: true }); } catch (e) { active.focus(); } }
  return ok;
}
function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
  }
  return Promise.resolve(legacyCopy(text));
}
$$('[data-copy]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var kind = btn.getAttribute('data-copy');
    var value = kind === 'phone' ? cfg.phone : cfg.address;
    copyText(value).then(function (ok) {
      if (!ok) { btn.classList.remove('done'); toast(cfg.toast.copyFailed.replace('{value}', value), true); return; }
      toast(kind === 'phone' ? cfg.toast.copiedPhone : cfg.toast.copiedAddress);
      btn.classList.add('done'); // the glyph morphs into a check mark (CSS)
      clearTimeout(btn.doneTimer);
      btn.doneTimer = setTimeout(function () { btn.classList.remove('done'); }, 1800);
    });
  });
});

/* ---------- share: system share sheet -> copy the text and link -> toast ---------- */
function shareByCopy(data) {
  var all = data.text + ' ' + data.url;
  copyText(all).then(function (ok) { toast(ok ? cfg.toast.copiedLink : cfg.toast.copyFailed.replace('{value}', all), !ok); });
}
$$('[data-share]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var data = { title: cfg.toast.shareTitle, text: cfg.toast.shareText, url: cfg.shareUrl };
    var canShare = navigator.share && (!navigator.canShare || navigator.canShare(data));
    if (!canShare) { shareByCopy(data); return; }
    navigator.share(data).catch(function (e) {
      // AbortError = the visitor closed the share sheet; anything else means sharing is unavailable.
      if (!e || e.name !== 'AbortError') shareByCopy(data);
    });
  });
});

/* ---------- click-to-load map: nothing is requested from Google before the tap ---------- */
$$('[data-loadmap]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var box = btn.closest('[data-map]');
    if (!box || $('iframe', box)) return;
    var f = document.createElement('iframe');
    var shown = false;
    var reveal = function () {
      if (shown) return;
      shown = true;
      var hadFocus = document.activeElement === btn;
      box.classList.add('ready'); // hides the placeholder and its button
      if (hadFocus) f.focus();
    };
    f.title = cfg.mapTitle;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.setAttribute('allowfullscreen', '');
    f.addEventListener('load', reveal);
    f.src = cfg.mapEmbed;
    box.appendChild(f);
    btn.setAttribute('aria-busy', 'true');
    setTimeout(reveal, 1500);
  });
});

/* ---------- header: scrolled state and the mobile menu ---------- */
var hdr = $('.hdr');
var menuBtn = $('.menu-b');
var mnav = $('#mnav');
var menuOpen = function () { return !!hdr && hdr.classList.contains('open'); };
function onScroll() { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8); }
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
function setMenu(open, focusFirst) {
  if (!hdr || !menuBtn) return;
  hdr.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? cfg.aria.menuClose : cfg.aria.menuOpen);
  if (open && focusFirst) { var first = $('a', mnav); if (first) first.focus(); }
}
if (hdr && menuBtn && mnav) {
  // Opened from the keyboard (Enter/Space: click detail 0) -> focus moves to the first menu item.
  menuBtn.addEventListener('click', function (e) { setMenu(!menuOpen(), e.detail === 0); });
  $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && menuOpen()) { setMenu(false); menuBtn.focus(); }
  });
  // Close when focus or a tap leaves the header, or when the layout no longer shows the menu button.
  hdr.addEventListener('focusout', function (e) { if (menuOpen() && e.relatedTarget && !hdr.contains(e.relatedTarget)) setMenu(false); });
  document.addEventListener('click', function (e) { if (menuOpen() && !hdr.contains(e.target)) setMenu(false); });
  window.addEventListener('resize', function () { if (menuOpen() && !menuBtn.getClientRects().length) setMenu(false); });
}

/* ---------- language switch: keep the section, remember the choice ---------- */
function currentSection() {
  var best = '';
  $$('main section[id]').forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) best = s.id; });
  return best;
}
$$('[data-lang-switch]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    try { localStorage.setItem(cfg.storageKey, a.getAttribute('data-lang-switch')); } catch (err) { /* storage blocked */ }
    var sec = currentSection();
    var href = a.getAttribute('href').split('#')[0] + (sec ? '#' + sec : '');
    a.setAttribute('href', href);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; // new tab/window: let the browser handle it
    e.preventDefault();
    var group = a.closest('.lang');
    if (group && !reduced()) { group.classList.add('go'); setTimeout(function () { location.href = href; }, 200); }
    else location.href = href;
  });
});
// Coming back with the Back button (page restored from memory): undo the switch animation, refresh the status.
window.addEventListener('pageshow', function (e) {
  if (!e.persisted) return;
  $$('.lang.go').forEach(function (g) { g.classList.remove('go'); });
  safePaint();
});

/* ---------- mobile bar: on phones (760 px and below) it is always on and the hero card has no buttons of its own
   (display: none, so the observer below reports them hidden); on tablets it shows whenever the hero's Call / WhatsApp /
   Directions buttons are not fully on screen. Floating WhatsApp (wide screens only): after the hero ---------- */
var fab = $('.fab');
var mbar = $('.mbar');
var heroActs = $('[data-hero-actions]');
var pastHero = false;
var actsHidden = false;
var blocked = 0;
function syncFloating() {
  if (fab) fab.classList.toggle('show', pastHero && blocked === 0);
  if (mbar) {
    mbar.classList.toggle('show', actsHidden);
    // While it is slid off screen, keep it out of the tab order and the accessibility tree (CSS adds visibility:hidden).
    mbar.inert = !actsHidden;
  }
}
if ('IntersectionObserver' in window && heroActs) {
  new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      actsHidden = en.intersectionRatio < 0.98;
      pastHero = !en.isIntersecting && en.boundingClientRect.top < 0;
    });
    syncFloating();
  }, { threshold: [0, 0.98] }).observe(heroActs);
  // Keep the button off content it could cover (map, action row, closing band, footer …).
  var inZone = [];
  var avoid = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var i = inZone.indexOf(en.target);
      if (en.isIntersecting && i < 0) inZone.push(en.target);
      else if (!en.isIntersecting && i > -1) inZone.splice(i, 1);
    });
    blocked = inZone.length;
    syncFloating();
  }, { rootMargin: '-78% 0px 0px 0px' });
  $$('.mapf, .acts, .cta, .foot, .con-art').forEach(function (el) { avoid.observe(el); });
} else {
  pastHero = actsHidden = true;
  syncFloating();
}

/* ---------- closing band: the Calendula linework draws itself once (CSS in the SVG respects reduced motion) ---------- */
var line = $('.cta-art img[data-src]');
function showLine() { if (line && !line.getAttribute('src')) line.src = line.getAttribute('data-src'); }
if (line && 'IntersectionObserver' in window && !reduced()) {
  var drawObs = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { showLine(); drawObs.disconnect(); }
  }, { threshold: 0.2 });
  drawObs.observe(line.parentNode);
} else showLine();

/* ---------- nav: mark the section in view ---------- */
var navLinks = $$('.nav a');
if (navLinks.length && 'IntersectionObserver' in window) {
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      navLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { spy.observe(s); });
}
