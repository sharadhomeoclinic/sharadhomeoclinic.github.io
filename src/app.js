// Dr. Sharad Homeo Clinic — progressive enhancement. With JS off every
// action is still a plain link; this file adds live status, copy/share,
// the click-to-load map, the floating WhatsApp button and the mobile bar.
// build.mjs wraps this file in an IIFE together with src/lib/hours.mjs.

var cfgEl = document.getElementById('cfg');
var cfg = cfgEl ? JSON.parse(cfgEl.textContent) : null;
var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

/* ---------- live status (Asia/Kolkata) ---------- */
function nowInClinic() {
  // ?now=YYYY-MM-DDTHH:MM (IST) lets the team preview any moment, e.g. ?now=2026-12-13T21:45
  var m = /[?&]now=(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/.exec(location.search);
  return m ? new Date(m[1] + ':00+05:30') : new Date();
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
  var key = DAY_KEYS[now.day];
  var sessions = cfg.hours.weekly[key] || [];
  $$('[data-today]').forEach(function (el) {
    el.textContent = '';
    (sessions.length ? sessions.map(function (r) { return fmtRange(r, cfg.time); }) : [main]).forEach(function (t) {
      var line = document.createElement('span');
      line.className = 'nw';
      line.textContent = t;
      el.appendChild(line);
    });
  });
  $$('[data-today-label]').forEach(function (el) { el.textContent = cfg.todayLabel + ' · ' + cfg.days[key]; });
  $$('.hrs tbody tr').forEach(function (tr) {
    tr.classList.toggle('is-today', (' ' + tr.getAttribute('data-days') + ' ').indexOf(' ' + key + ' ') > -1);
  });
}
paintStatus();
setInterval(paintStatus, 30000);

/* ---------- toast ---------- */
var toastEl = $('.toast');
var toastTimer;
function toast(msg, isError) {
  if (!toastEl) return;
  $('span', toastEl).textContent = msg;
  toastEl.classList.toggle('err', !!isError);
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, isError ? 7000 : 3200);
}

/* ---------- copy ---------- */
function legacyCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
  document.body.appendChild(ta);
  ta.select();
  var ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  document.body.removeChild(ta);
  return ok;
}
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
  }
  return Promise.resolve(legacyCopy(text));
}
$$('[data-copy]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var kind = btn.getAttribute('data-copy');
    var value = kind === 'phone' ? cfg.phone : cfg.address;
    copyText(value).then(function (ok) {
      if (ok) {
        toast(kind === 'phone' ? cfg.toast.copiedPhone : cfg.toast.copiedAddress);
        btn.classList.add('done');
        setTimeout(function () { btn.classList.remove('done'); }, 1800);
      } else {
        toast(cfg.toast.copyFailed.replace('{value}', value), true);
      }
    });
  });
});

/* ---------- share ---------- */
$$('[data-share]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var data = { title: cfg.toast.shareTitle, text: cfg.toast.shareText, url: cfg.shareUrl };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
      return;
    }
    var all = data.text + ' ' + data.url;
    copyText(all).then(function (ok) {
      toast(ok ? cfg.toast.copiedLink : cfg.toast.copyFailed.replace('{value}', all), !ok);
    });
  });
});

/* ---------- click-to-load map (no request to Google before the tap) ---------- */
$$('[data-loadmap]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var box = btn.closest('[data-map]');
    if (!box || $('iframe', box)) return;
    var f = document.createElement('iframe');
    f.src = cfg.mapEmbed;
    f.title = cfg.mapTitle;
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.setAttribute('allowfullscreen', '');
    f.addEventListener('load', function () { box.classList.add('ready'); });
    box.appendChild(f);
    setTimeout(function () { box.classList.add('ready'); f.focus(); }, 1200);
  });
});

/* ---------- header: scrolled state, menu ---------- */
var hdr = $('.hdr');
var menuBtn = $('.menu-b');
function onScroll() { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8); }
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
function setMenu(open) {
  if (!hdr || !menuBtn) return;
  hdr.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? cfg.aria.menuClose : cfg.aria.menuOpen);
}
if (menuBtn) {
  menuBtn.addEventListener('click', function () { setMenu(!hdr.classList.contains('open')); });
  $$('#mnav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hdr.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
}

/* ---------- language switch: keep the section, remember the choice ---------- */
function currentSection() {
  var best = '';
  $$('main section[id]').forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) best = s.id; });
  return best;
}
$$('[data-lang-switch]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var to = a.getAttribute('data-lang-switch');
    try { localStorage.setItem(cfg.storageKey, to); } catch (err) { /* private mode */ }
    var sec = currentSection();
    var href = a.getAttribute('href').split('#')[0] + (sec ? '#' + sec : '');
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) { a.setAttribute('href', href); return; }
    e.preventDefault();
    var group = a.closest('.lang');
    if (group && !reduced) { group.classList.add('go'); setTimeout(function () { location.href = href; }, 200); }
    else location.href = href;
  });
});

/* ---------- floating WhatsApp + mobile bar: only after the hero actions leave the screen ---------- */
var fab = $('.fab');
var mbar = $('.mbar');
var heroActs = $('[data-hero-actions]');
var pastHero = false;
var blocked = 0;
function syncFloating() {
  if (fab) fab.classList.toggle('show', pastHero && blocked === 0);
  if (mbar) mbar.classList.toggle('show', pastHero);
}
if ('IntersectionObserver' in window && heroActs) {
  new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { pastHero = !en.isIntersecting && en.boundingClientRect.top < 0; });
    syncFloating();
  }).observe(heroActs);
  // Keep the button off content it could cover (map, action row, closing band, footer).
  var inZone = new Set();
  var avoid = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) inZone.add(en.target); else inZone.delete(en.target); });
    blocked = inZone.size;
    syncFloating();
  }, { rootMargin: '-78% 0px 0px 0px' });
  $$('.mapf, .acts, .cta, .foot, .qcard, .con-art').forEach(function (el) { avoid.observe(el); });
} else {
  pastHero = true;
  syncFloating();
}

/* ---------- closing band: the Calendula linework draws itself once, when it comes into view ---------- */
var line = $('.cta-art img[data-src]');
function showLine() { if (line && !line.src) line.src = line.getAttribute('data-src'); }
if (line && 'IntersectionObserver' in window && !reduced) {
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
      navLinks.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false'); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { spy.observe(s); });
}
