// HTML templates for the clinic site. Pure functions: (data) -> string.
// All copy comes from content/site.json; the only literals here are the
// decorative herbarium/map labels in DECOR (no claims, no medical text).

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fill = (s, map) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));

// Decorative specimen / sketch labels (aria-hidden art only).
const DECOR = {
  en: { pl1: 'Pl. I', herb: 'Herbarium', no1: 'No. 001', pl2: 'Pl. II', no2: 'No. 002', fam1: 'Fam. Asteraceae', com1: 'Pot marigold', fam2: 'Fam. Lamiaceae', com2: 'Tulsi', loc: 'Loc. Prayagraj', cm: '5 cm', road: 'Beli Road', chauraha: 'Jagram Chauraha', area: 'New Katra', nts: 'Sketch · not to scale', no: 'No.' },
  hi: { pl1: 'चित्र 1', herb: 'वनस्पति संग्रह', no1: 'क्र. 001', pl2: 'चित्र 2', no2: 'क्र. 002', fam1: 'कुल ऐस्टरेसी', com1: 'पॉट मैरीगोल्ड', fam2: 'कुल लैमिएसी', com2: 'तुलसी', loc: 'स्थान प्रयागराज', cm: '5 सेमी', road: 'बेली रोड', chauraha: 'जगराम चौराहा', area: 'न्यू कटरा', nts: 'रेखाचित्र · पैमाने पर नहीं', no: 'क्र.' }
};

// ---------- icons (24×24 line glyphs; WhatsApp is the filled brand glyph) ----------
const ICONS = {
  wa: '<path fill="currentColor" stroke="none" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.37l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41Z"/>',
  call: '<path d="M21 16.4v2.9a1.9 1.9 0 0 1-2.1 1.9 18.9 18.9 0 0 1-8.2-2.9 18.6 18.6 0 0 1-5.7-5.7A18.9 18.9 0 0 1 2.1 4.3 1.9 1.9 0 0 1 4 2.2h2.9a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.7a1.9 1.9 0 0 1-.4 2L7.8 9.7a15.2 15.2 0 0 0 5.7 5.7l1.2-1.2a1.9 1.9 0 0 1 2-.4c.9.3 1.8.6 2.7.7a1.9 1.9 0 0 1 1.6 1.9Z"/>',
  dir: '<path d="M12 2.6 21.4 12 12 21.4 2.6 12ZM9.2 15v-3.2h5.6M12.6 9.4l2.4 2.4-2.4 2.4"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0ZM14.8 10a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0Z"/>',
  map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4ZM9 4v14M15 6v14"/>',
  share: '<path d="M20.6 5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0ZM8.6 12a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0ZM20.6 19a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0ZM8.3 13.3l7.4 4.4M15.7 6.3l-7.4 4.4"/>',
  copyAddr: '<path d="M9 3.5h6v2.6H9zM8.6 4.8H6.5a2 2 0 0 0-2 2v12.7a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V6.8a2 2 0 0 0-2-2h-2.1M12 18.2s-3.4-2.7-3.4-5.4a3.4 3.4 0 0 1 6.8 0c0 2.7-3.4 5.4-3.4 5.4ZM12 12.6v.1"/>',
  copyNum: '<path d="M9 3.5h6v2.6H9zM8.6 4.8H6.5a2 2 0 0 0-2 2v12.7a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V6.8a2 2 0 0 0-2-2h-2.1M10.6 10l-1 8M14.6 10l-1 8M8.4 12.4h7.6M7.9 15.6h7.6"/>',
  user: '<path d="M15.5 20.5v-1.8a3.7 3.7 0 0 0-3.7-3.7H5.7A3.7 3.7 0 0 0 2 18.7v1.8M12.4 7.6a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 0 1 7.4 0ZM19.5 8v6M22.5 11h-6"/>',
  arr: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  ext: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
  clock: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3.2 2"/>',
  check: '<path d="m4.5 12.5 4.8 4.8L19.5 7"/>',
  info: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5.5M12 7.6v.1"/>',
  list: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.1M4 12h.1M4 17.5h.1"/>'
};
const sprite = () => `<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false">${Object.entries(ICONS).map(([k, p]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${p}</symbol>`).join('')}</svg>`;
export const icon = (name, cls = '') => `<svg class="i i-${name}${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
// Copy buttons morph their glyph into a check mark on success.
const copyIcon = (name) => `<span class="morph">${icon(name, 'm-main')}${icon('check', 'm-ok')}</span>`;

// ---------- page ----------
export function renderPage(ctx) {
  const { site, lang, art, H, year, assets } = ctx;
  const L = site[lang], C = site.clinic, K = site.links, Q = site.quote[lang], D = DECOR[lang];
  const other = lang === 'en' ? 'hi' : 'en';
  const base = lang === 'en' ? '' : '../';
  const otherHref = lang === 'en' ? 'hi/' : '../';
  const pageUrl = site.site.url.replace(/\/$/, '') + site.site.paths[lang];
  const wa = `${K.whatsapp}?text=${encodeURIComponent(L.whatsappMessage)}`;
  const nt = L.aria.newTab;
  const T = L.time;
  const week = H.groupWeek(site.hours.weekly);
  const dayLabel = (row) => row.days.length === 1 ? L.days[row.days[0]] : L.days[row.days[0]] + ' – ' + L.days[row.days[row.days.length - 1]];
  const dayShort = (row) => row.days.length === 1 ? L.days.short[row.days[0]] : L.days.short[row.days[0]] + '–' + L.days.short[row.days[row.days.length - 1]];
  const weekSummary = week.map((r) => `<span class="nw">${esc(dayShort(r))}: ${esc(H.fmtSessions(r.sessions, T))}</span>`).join(' ');
  const sundayHours = H.fmtSessions(site.hours.weekly.sun, T);
  const ext = (href, cls, inner, label) => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener"${label ? ` aria-label="${esc(label + ' ' + nt)}"` : ''}>${inner}${label ? '' : `<span class="sr"> ${esc(nt)}</span>`}</a>`;
  const status = (cls = '') => `<span class="status${cls ? ' ' + cls : ''}" data-status><span class="dot" aria-hidden="true"></span><b>${esc(L.status.noScript)}</b><span class="sd"></span></span>`;
  const sh = (no, text, id) => `<div class="sh"><span class="no" aria-hidden="true">${no}</span><span class="ru" aria-hidden="true"></span>${id ? `<h2 class="nm" id="${id}">${esc(text)}</h2>` : `<span class="nm">${esc(text)}</span>`}</div>`;
  const headline = L.hero.headline.map((p) => p.accent ? `<em>${esc(p.text)}</em>` : `<span>${esc(p.text)}</span>`).join(' ');
  const quals = C.qualificationList;
  const regd = C.registration && C.registration.number ? `<p class="regd">${esc(L.footer.regdLabel)} ${esc(C.registration.number)}${C.registration.authority[lang] ? ' · ' + esc(C.registration.authority[lang]) : ''}</p>` : '';
  const addr = C.address[lang];
  const nb = (s) => esc(s).replace(/(\d{5}) (\d{5})/g, '<span class="nb">$1 $2</span>');
  const portrait = (sizes) => `<picture><source type="image/webp" srcset="${base}assets/img/doctor-portrait-warm-480.webp 480w, ${base}assets/img/doctor-portrait-warm-800.webp 800w" sizes="${sizes}"><img src="${base}assets/img/doctor-portrait-warm-800.jpg" srcset="${base}assets/img/doctor-portrait-warm-480.jpg 480w, ${base}assets/img/doctor-portrait-warm-800.jpg 800w" sizes="${sizes}" width="800" height="1000" alt="${esc(L.doctor.portraitAlt)}" loading="lazy" decoding="async"></picture>`;

  const cfg = {
    lang, other, otherHref, storageKey: 'shc-lang',
    hours: site.hours, status: L.status, time: T, days: L.days, toast: L.toast,
    todayLabel: L.glance.todayLabel, aria: { menuOpen: L.aria.menuOpen, menuClose: L.aria.menuClose },
    phone: C.phone.display, address: C.name[lang] + ', ' + addr.oneLine,
    shareUrl: pageUrl, mapEmbed: K.mapEmbed, mapTitle: C.name[lang] + ' — ' + L.visit.openInMaps
  };

  // Head script: marks JS as available; links the web manifest only when served over http(s) (a file:// preview
  // would log a CORS error); lands on a #section instantly instead of smooth-scrolling the whole page; and on the
  // English page, for a fresh visit (not Back/reload), opens the Hindi page if the visitor chose Hindi before.
  const head = `<!doctype html>
<html lang="${site.site.htmlLang[lang]}" class="l-${lang}" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(L.meta.title)}</title>
<meta name="description" content="${esc(L.meta.description)}">
${site.site.indexing ? '' : '<meta name="robots" content="noindex, nofollow">\n'}${site.site.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(site.site.googleSiteVerification)}">\n` : ''}<meta name="color-scheme" content="light">
<meta name="theme-color" content="#FAF6EC">
<link rel="canonical" href="${esc(pageUrl)}">
<link rel="alternate" hreflang="en-IN" href="${esc(site.site.url.replace(/\/$/, '') + site.site.paths.en)}">
<link rel="alternate" hreflang="hi-IN" href="${esc(site.site.url.replace(/\/$/, '') + site.site.paths.hi)}">
<link rel="alternate" hreflang="x-default" href="${esc(site.site.url.replace(/\/$/, '') + site.site.paths.en)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(C.name[lang])}">
<meta property="og:title" content="${esc(L.meta.ogTitle)}">
<meta property="og:description" content="${esc(L.meta.ogDescription)}">
<meta property="og:url" content="${esc(pageUrl)}">
<meta property="og:locale" content="${lang === 'en' ? 'en_IN' : 'hi_IN'}">
<meta property="og:locale:alternate" content="${lang === 'en' ? 'hi_IN' : 'en_IN'}">
<meta property="og:image" content="${esc(site.site.url.replace(/\/$/, ''))}/assets/og/og-${lang}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(L.meta.ogImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(L.meta.ogTitle)}">
<meta name="twitter:description" content="${esc(L.meta.ogDescription)}">
<meta name="twitter:image" content="${esc(site.site.url.replace(/\/$/, ''))}/assets/og/og-${lang}.jpg">
<meta name="twitter:image:alt" content="${esc(L.meta.ogImageAlt)}">
<link rel="icon" href="${base}assets/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${base}assets/brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${base}assets/brand/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${ctx.fonts.map((f) => `<link rel="stylesheet" href="${esc(f)}">`).join('\n')}
<link rel="stylesheet" href="${base}assets/styles.css?v=${assets.cssHash}">
<script>(function(d,l){var h=d.documentElement,f=l.protocol==='file:';h.classList.add('js');if(!f){var m=d.createElement('link');m.rel='manifest';m.href='${base}site.webmanifest';d.head.appendChild(m)}if(l.hash){h.style.scrollBehavior='auto';addEventListener('load',function(){setTimeout(function(){h.style.scrollBehavior=''},300)})}${lang === 'en' ? `try{var n=performance.getEntriesByType('navigation')[0];if(localStorage.getItem('shc-lang')==='hi'&&(!n||n.type==='navigate'))l.replace('hi/'+(f?'index.html':'')+l.hash)}catch(e){}` : ''}})(document,location)</script>
<script type="application/ld+json">${ctx.jsonLd}</script>
</head>`;

  const header = `<a class="skip" href="#main">${esc(L.skipLink)}</a>
${sprite()}
<header class="hdr" id="top">
  <div class="wrap hdr-in">
    <a class="brand" href="#top" aria-label="${esc(L.aria.logoHome)}">
      ${art.logo}
      <span class="brand-t"><span class="brand-n">${esc(C.name[lang])}</span><span class="brand-s" lang="${other}">${esc(C.name[other])}</span></span>
    </a>
    <nav class="nav" aria-label="${esc(L.nav.menu)}">
      <a href="#doctor">${esc(L.nav.doctor)}</a><a href="#principle">${esc(L.nav.principle)}</a><a href="#consultation">${esc(L.nav.consultation)}</a><a href="#visit">${esc(L.nav.visit)}</a><a href="#faq">${esc(L.nav.faq)}</a>
    </nav>
    <div class="lang" role="group" aria-label="${esc(L.lang.groupLabel)}" data-lang="${lang}">
      <span class="lang-thumb" aria-hidden="true"></span>
      ${lang === 'en'
        ? `<span class="lang-o is-on" aria-current="true">EN</span><a class="lang-o" href="${otherHref}" hreflang="hi-IN" lang="hi" data-lang-switch="hi" aria-label="${esc(L.aria.langSwitch)}">हिं</a>`
        : `<a class="lang-o" href="${otherHref}" hreflang="en-IN" lang="en" data-lang-switch="en" aria-label="${esc(L.aria.langSwitch)}">EN</a><span class="lang-o is-on" aria-current="true">हिं</span>`}
    </div>
    ${ext(wa, 'btn btn-p hdr-wa', `${icon('wa')}<span class="bl">${esc(L.hero.actions.whatsapp)}</span>`)}
    <button class="menu-b" type="button" aria-expanded="false" aria-controls="mnav" aria-label="${esc(L.aria.menuOpen)}"><span class="bars" aria-hidden="true"></span><span class="ml" aria-hidden="true">${esc(L.nav.menu)}</span></button>
  </div>
  <nav class="mnav" id="mnav" aria-label="${esc(L.nav.menu)}">
    <div class="wrap">
      <a href="#doctor">${esc(L.nav.doctor)}</a><a href="#principle">${esc(L.nav.principle)}</a><a href="#consultation">${esc(L.nav.consultation)}</a><a href="#visit">${esc(L.nav.visit)}</a><a href="#faq">${esc(L.nav.faq)}</a>
      <div class="mnav-acts">
        ${ext(wa, 'btn btn-p', `${icon('wa')}<span>${esc(L.hero.actions.whatsapp)}</span>`)}
        <a class="btn btn-o" href="${esc(C.phone.tel)}">${icon('call')}<span>${nb(L.hero.actions.call)}</span></a>
      </div>
    </div>
  </nav>
</header>`;

  const hero = `<section class="hero" aria-labelledby="h-hero">
  <div class="wrap">
    <div class="dateline">
      <span class="loc">${esc(L.hero.eyebrow)}</span>
      <span class="mid">${esc(addr.lines[0])}</span>
      ${status('st-hero')}
    </div>
    <div class="hero-g">
      <h1 class="h1" id="h-hero">${headline}</h1>
      <div class="hero-p" aria-hidden="true">
        <figure class="plate">
          <div class="plate-t"><span>${esc(D.pl1)}</span><span>${esc(D.herb)}</span><span>${esc(D.no1)}</span></div>
          <div class="plate-art"><img src="${base}assets/art/plate-calendula.svg" width="720" height="940" alt="" fetchpriority="high" decoding="async"></div>
          <figcaption class="plate-f">
            <span class="scale"><span class="bar"><i></i><i></i><i></i><i></i><i></i></span><span class="nums"><span>0</span><span>${esc(D.cm)}</span></span></span>
            <span class="label"><span class="lt">${esc(C.shortName[lang])}</span><i class="latin" lang="la">Calendula officinalis L.</i><span class="row"><span>${esc(D.fam1)}</span><span>${esc(D.com1)}</span></span><span class="row"><span>${esc(D.loc)}</span></span></span>
          </figcaption>
        </figure>
      </div>
      <aside class="glance" aria-labelledby="h-glance">
        <div class="glance-h"><h2 class="glance-t" id="h-glance">${esc(L.glance.title)}</h2><a class="more" href="#visit">${esc(L.glance.allHoursLink)}${icon('arr')}</a></div>
        <dl class="glance-dl">
          <div><dt data-today-label>${esc(L.visit.hoursHeading)}</dt><dd data-today>${weekSummary}</dd></div>
          <div><dt>${esc(L.glance.addressLabel)}</dt><dd>${esc(addr.lines[0])}<span class="sub">${esc(addr.lines[1])}</span></dd></div>
        </dl>
        <div class="glance-acts" role="group" aria-label="${esc(L.glance.actionsLabel)}" data-hero-actions>
          ${ext(wa, 'btn btn-p', `${icon('wa')}<span>${esc(L.hero.actions.whatsapp)}</span>`)}
          <a class="btn btn-o" href="${esc(C.phone.tel)}" aria-label="${esc(L.aria.call)}">${icon('call')}<span>${nb(L.hero.actions.call)}</span></a>
          ${ext(K.directions, 'btn btn-o', `${icon('dir')}<span>${esc(L.hero.actions.directions)}</span>`)}
        </div>
      </aside>
      <p class="lead">${esc(L.hero.sub)}</p>
      <dl class="ledger">
        ${L.hero.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}
      </dl>
    </div>
  </div>
</section>`;

  const doctor = `<section class="sec" id="doctor" aria-labelledby="h-doc">
  <div class="wrap">
    ${sh('01', L.doctor.kicker)}
    <div class="g12">
      <div class="doc-art">
        <figure class="cameo">
          <img class="wreath" src="${base}assets/art/wreath.svg" width="600" height="768" alt="" loading="lazy" decoding="async">
          <div class="oval">${portrait('(max-width: 1020px) 60vw, 300px')}</div>
        </figure>
      </div>
      <div class="doc-c">
        <h2 class="h2" id="h-doc">${esc(L.doctor.heading)}</h2>
        <p class="doc-sub">${esc(L.doctor.sub)}</p>
        ${L.doctor.paragraphs.map((p, i) => `<p${i === 0 ? ' class="first"' : ''}>${esc(p)}</p>`).join('\n        ')}
        <dl class="dl">
          <div><dt>${esc(L.doctor.credentialsLabel)}</dt><dd>${quals.map((q) => `<span class="cred"><b>${esc(q.code[lang])}</b><span class="gloss">${esc(q.gloss[lang])}</span></span>`).join('')}</dd></div>
          <div><dt>${esc(L.doctor.experienceLabel)}</dt><dd>${esc(L.doctor.experienceValue)}</dd></div>
        </dl>
        <div class="btns">
          ${ext(wa, 'btn btn-p', `${icon('wa')}<span>${esc(L.hero.actions.whatsapp)}</span>`)}
          <a class="btn-l" href="#consultation">${esc(L.consultation.heading)}${icon('arr')}</a>
        </div>
      </div>
    </div>
  </div>
</section>`;

  const principle = `<section class="sec principle tint" id="principle" aria-labelledby="h-pr">
  <div class="wrap">
    ${sh('02', L.principle.kicker, 'h-pr')}
    <!--lint:quote-->
    <figure class="qframe">
      <span class="qorn" aria-hidden="true"></span>
      <blockquote class="qt" cite="https://archive.org/details/organon-of-medicine-6th-edition-completed-1842-german-edition-published-1921-eng"><p>${esc(Q.text)}</p></blockquote>
      <figcaption class="qa"><span class="qfl" aria-hidden="true"><svg viewBox="786 -2 251 294" focusable="false"><path class="l1" d="M892.3 0.1C911.1 61 844.5 156.8 788.7 141.1C756.9 87 836.4 -2.9 892.3 0.1Z"/><path class="l2" d="M1035 246C985.9 287.2 862.3 258.8 829.9 201.2C824.9 192.3 822.4 182.9 820.9 173C881.5 112.3 1022 180.6 1035 246Z"/></svg></span><span class="qa-by">${esc(Q.author)}</span><cite>${esc(Q.work)}</cite></figcaption>
      <details class="qfull">
        <summary><span>${esc(L.principle.fullTextLabel)}</span><span class="pm" aria-hidden="true"></span></summary>
        <p>${esc(Q.fullText)}</p>
      </details>
    </figure>
    <!--/lint:quote-->
    <p class="qafter">${esc(L.principle.after)}</p>
  </div>
</section>`;

  const steps = L.consultation.steps.map((s, i) => `<li class="step"><span class="sn" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('\n        ');
  const consultation = `<section class="sec" id="consultation" aria-labelledby="h-con">
  <div class="wrap">
    ${sh('03', L.consultation.kicker)}
    <div class="g12 con-g">
      <div class="con-h">
        <h2 class="h2" id="h-con">${esc(L.consultation.heading)}</h2>
        <p class="lead">${esc(L.consultation.intro)}</p>
        <ol class="steps">
        ${steps}
        </ol>
      </div>
      <div class="con-art" aria-hidden="true">
        <figure class="plate">
          <div class="plate-t"><span>${esc(D.pl2)}</span><span>${esc(D.no2)}</span></div>
          <div class="plate-art"><img src="${base}assets/art/plate-tulsi.svg" width="520" height="808" alt="" loading="lazy" decoding="async"></div>
          <figcaption class="plate-f"><span class="label"><i class="latin" lang="la">Ocimum tenuiflorum L.</i><span class="row"><span>${esc(D.fam2)}</span><span>${esc(D.com2)}</span></span></span></figcaption>
        </figure>
      </div>
      <div class="bring">
        <h3 class="kicker">${esc(L.consultation.bringHeading)}</h3>
        <ul>${L.consultation.bringItems.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>`;

  const scope = `<section class="sec tint" id="scope" aria-labelledby="h-scope">
  <div class="wrap">
    ${sh('04', L.scope.kicker)}
    <h2 class="h2 scope-h" id="h-scope">${esc(L.scope.heading)}</h2>
    <ul class="cab" role="list">
      ${L.scope.cells.map((c, i) => `<li class="cell"><div class="cell-t"><span class="no">${esc(D.no)} ${String(i + 1).padStart(2, '0')}</span><img class="ico" src="${base}assets/art/icon-${(i % 6) + 1}.svg" width="96" height="96" alt="" loading="lazy" decoding="async"></div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>`;

  const hoursRows = week.map((r) => {
    const [m, e] = [r.sessions.find((s) => H.toMin(s[0]) < 960), r.sessions.find((s) => H.toMin(s[0]) >= 960)];
    return `<tr data-days="${r.days.join(' ')}"><th scope="row">${esc(dayLabel(r))}<span class="tag">${esc(L.glance.todayLabel)}</span></th><td data-label="${esc(L.visit.sessionMorning)}">${m ? esc(H.fmtRange(m, T)) : '—'}</td><td data-label="${esc(L.visit.sessionEvening)}">${e ? esc(H.fmtRange(e, T)) : `<span class="closed">${esc(L.visit.closedEvening)}</span>`}</td></tr>`;
  }).join('');

  const act = (inner, label, opts) => opts.href
    ? (opts.ext ? `<a class="act" href="${esc(opts.href)}" target="_blank" rel="noopener"><span class="ic">${inner}</span><span>${esc(label)}</span><span class="sr"> ${esc(nt)}</span></a>`
      : `<a class="act" href="${esc(opts.href)}"${opts.type ? ` type="${esc(opts.type)}"` : ''}><span class="ic">${inner}</span><span>${esc(label)}</span></a>`)
    : `<button class="act js-only" type="button" ${opts.data}><span class="ic">${inner}</span><span>${esc(label)}</span></button>`;

  const mapPlan = `<svg class="plan" viewBox="0 0 560 440" aria-hidden="true" focusable="false">
        <defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v7" class="hatch"/></pattern></defs>
        <rect class="pl-bg" width="560" height="440"/>
        <g class="pl-blocks"><rect x="28" y="26" width="150" height="104" rx="6"/><rect x="200" y="26" width="118" height="70" rx="6"/><rect x="398" y="20" width="136" height="96" rx="6"/><rect x="24" y="292" width="132" height="124" rx="6"/><rect x="380" y="300" width="160" height="116" rx="6"/><rect x="196" y="330" width="110" height="86" rx="6"/><rect x="420" y="170" width="118" height="92" rx="6"/></g>
        <rect class="pl-park" x="30" y="160" width="104" height="96" rx="10"/>
        <g class="pl-trees"><circle cx="58" cy="186" r="9"/><circle cx="92" cy="200" r="11"/><circle cx="66" cy="226" r="8"/><circle cx="108" cy="236" r="9"/></g>
        <g class="pl-road"><path d="M-10 410 C120 330 210 270 300 214 S460 110 580 40"/><path d="M300 214 L300 -10"/><path d="M300 214 L590 300"/><path d="M300 214 L-10 196"/><path d="M300 214 L262 450"/></g>
        <g class="pl-road-c"><path d="M-10 410 C120 330 210 270 300 214 S460 110 580 40"/><path d="M300 214 L300 -10"/><path d="M300 214 L590 300"/><path d="M300 214 L-10 196"/><path d="M300 214 L262 450"/></g>
        <circle class="pl-ring" cx="300" cy="214" r="30"/><circle class="pl-isle" cx="300" cy="214" r="13"/>
        <text class="pl-t pl-road-t" transform="translate(126 342) rotate(-31)">${esc(D.road)}</text>
        <text class="pl-t" x="336" y="250">${esc(D.chauraha)}</text>
        <text class="pl-area" x="206" y="62">${esc(D.area)}</text>
        <g class="pl-pin" transform="translate(362 160)"><path d="M0 0c-11-15-17-24-17-33a17 17 0 0 1 34 0c0 9-6 18-17 33Z"/><circle cx="0" cy="-33" r="6"/></g>
        <g class="pl-n" transform="translate(516 392)"><circle r="17"/><path d="M0-11 5 6 0 2-5 6Z"/><text y="-21">N</text></g>
        <text class="pl-nts" x="28" y="430">${esc(D.nts)}</text>
      </svg>`;

  const visit = `<section class="sec" id="visit" aria-labelledby="h-visit">
  <div class="wrap">
    ${sh('05', L.visit.kicker)}
    <div class="g12">
      <div class="vi">
        <h2 class="h2" id="h-visit">${esc(L.visit.heading)}</h2>
        <p class="lead">${esc(L.visit.intro)}</p>
        <div class="blk">
          <h3 class="kicker">${esc(L.visit.addressHeading)}</h3>
          <address class="addr">${addr.lines.map(esc).join('<br>')}</address>
          <p class="lm">${icon('pin')}<span>${esc(C.landmark[lang])}</span></p>
          <button class="mini js-only" type="button" data-copy="address">${copyIcon('copyAddr')}<span>${esc(L.actions.copyAddress)}</span></button>
        </div>
        <div class="blk">
          <h3 class="kicker" id="h-hours">${esc(L.visit.hoursHeading)}</h3>
          <table class="hrs" aria-labelledby="h-hours">
            <thead><tr><td></td><th scope="col">${esc(L.visit.sessionMorning)}</th><th scope="col">${esc(L.visit.sessionEvening)}</th></tr></thead>
            <tbody>${hoursRows}</tbody>
          </table>
          ${status('st-visit')}
          <p class="note">${icon('info')}<span>${esc(L.status.holidayNote)}</span></p>
        </div>
        <div class="blk">
          <h3 class="kicker">${esc(L.footer.contactHeading)}</h3>
          <a class="tel" href="${esc(C.phone.tel)}" aria-label="${esc(L.aria.call)}">${esc(C.phone.display)}</a>
          <button class="mini js-only" type="button" data-copy="phone">${copyIcon('copyNum')}<span>${esc(L.actions.copyPhone)}</span></button>
          <p class="note">${icon('info')}<span>${esc(L.visit.appointmentsNote)}</span></p>
        </div>
      </div>
      <figure class="vm mapf">
        <div class="map" data-map>
          ${mapPlan}
          <div class="map-ph">
            <button class="btn btn-p js-only" type="button" data-loadmap aria-label="${esc(L.aria.loadMap)}">${icon('map')}<span>${esc(L.visit.mapLoad)}</span></button>
            <p class="map-note js-only">${esc(L.visit.mapNote)}</p>
          </div>
        </div>
        <figcaption><span class="latin">${esc(L.visit.howToReachHeading)}</span><span class="how">${esc(L.visit.howToReach)}</span>${ext(K.mapsListing, 'btn-l', `<span>${esc(L.visit.openInMaps)}</span>${icon('ext')}`)}</figcaption>
      </figure>
    </div>
    <div class="acts" role="group" aria-label="${esc(L.glance.actionsLabel)}">
      ${act(icon('dir'), L.actions.directions, { href: K.directions, ext: true })}
      ${act(icon('call'), L.actions.call, { href: C.phone.tel })}
      ${act(icon('wa'), L.actions.whatsapp, { href: wa, ext: true })}
      ${act(icon('map'), L.actions.maps, { href: K.mapsListing, ext: true })}
      ${act(copyIcon('copyAddr'), L.actions.copyAddress, { data: 'data-copy="address"' })}
      ${act(copyIcon('copyNum'), L.actions.copyPhone, { data: 'data-copy="phone"' })}
      ${act(icon('user'), L.actions.save, { href: base + site.site.vcardFile, type: 'text/vcard' })}
      ${act(icon('share'), L.actions.share, { data: 'data-share' })}
    </div>
  </div>
</section>`;

  const faq = `<section class="sec tint" id="faq" aria-labelledby="h-faq">
  <div class="wrap">
    ${sh('06', L.faq.kicker)}
    <div class="g12">
      <div class="fq-s">
        <h2 class="h2" id="h-faq">${esc(L.faq.heading)}</h2>
        <div class="qcard">
          <span class="kicker">${esc(L.footer.contactHeading)}</span>
          <a class="tel" href="${esc(C.phone.tel)}" aria-label="${esc(L.aria.call)}">${esc(C.phone.display)}</a>
          ${status('st-card')}
          ${ext(wa, 'btn-l', `${icon('wa')}<span>${esc(L.hero.actions.whatsapp)}</span>`)}
        </div>
      </div>
      <div class="fq-l">
        ${L.faq.items.map((f, i) => `<details class="fq"${i === 0 ? ' open' : ''}><summary><span>${esc(f.q)}</span><span class="pm" aria-hidden="true"></span></summary><div class="ans"><p>${esc(fill(f.a, { sundayHours }))}</p></div></details>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>`;

  const cta = `<section class="cta" id="book" aria-labelledby="h-cta">
  <div class="cta-art" aria-hidden="true"><img class="line" data-src="${base}assets/art/calendula-line.svg" width="720" height="940" alt="" decoding="async"><noscript><img class="line" src="${base}assets/art/calendula-line.svg" width="720" height="940" alt=""></noscript></div>
  <div class="wrap cta-c">
    <h2 class="h2" id="h-cta">${esc(L.cta.heading)}</h2>
    <p>${esc(L.cta.text)}</p>
    <div class="btns">
      ${ext(wa, 'btn btn-p', `${icon('wa')}<span>${esc(L.hero.actions.whatsapp)}</span>`)}
      <a class="btn btn-o" href="${esc(C.phone.tel)}" aria-label="${esc(L.aria.call)}">${icon('call')}<span>${nb(L.hero.actions.call)}</span></a>
    </div>
    <p class="cta-note">${esc(L.visit.appointmentsNote)}</p>
  </div>
</section>`;

  const footer = `<footer class="foot">
  <div class="wrap">
    <div class="fg">
      <div class="fb">
        <a class="brand" href="#top" aria-label="${esc(L.aria.logoHome)}"><img class="seal" src="${base}assets/brand/logo-mark-mono-light.svg" width="42" height="46" alt=""><span class="brand-t"><span class="brand-n">${esc(C.name[lang])}</span><span class="brand-s" lang="${other}">${esc(C.name[other])}</span></span></a>
        <p class="fdoc"><b>${esc(C.doctor[lang])}</b><br>${esc(C.qualifications[lang])} · ${esc(C.role[lang])}</p>
        ${regd}
      </div>
      <div>
        <h2>${esc(L.footer.hoursHeading)}</h2>
        <ul class="fh">${week.map((r) => `<li><span>${esc(dayLabel(r))}</span><span>${esc(H.fmtSessions(r.sessions, T))}</span></li>`).join('')}</ul>
        ${status('st-foot')}
      </div>
      <div>
        <h2>${esc(L.footer.contactHeading)}</h2>
        <ul class="fl">
          <li><a href="${esc(C.phone.tel)}">${icon('call')}<span>${esc(C.phone.display)}</span></a></li>
          <li>${ext(wa, '', `${icon('wa')}<span>${esc(L.actions.whatsapp)}</span>`)}</li>
          <li>${ext(K.directions, '', `${icon('dir')}<span>${esc(L.actions.directions)}</span>`)}</li>
        </ul>
        <address class="faddr">${esc(addr.oneLine)}</address>
      </div>
      <div>
        <h2>${esc(L.footer.alsoListed)}</h2>
        <ul class="fl">
          <li>${ext(K.mapsListing, '', `${icon('map')}<span>${esc(L.actions.maps)}</span>`)}</li>
          <li>${ext(K.justdial, '', `${icon('list')}<span>${esc(L.actions.justdial)}</span>`)}</li>
          <li><a href="${otherHref}" hreflang="${site.site.htmlLang[other]}" lang="${other}" data-lang-switch="${other}">${icon('arr')}<span>${esc(L.lang.otherFull)}</span></a></li>
        </ul>
      </div>
    </div>
    <div class="disc">
      <p>${esc(L.footer.disclaimer)}</p>
      <p>${esc(L.visit.appointmentsNote)}</p>
      <p>${esc(L.footer.privacy)}</p>
      <p class="copy">${esc(fill(L.footer.copyright, { year }))}</p>
    </div>
  </div>
</footer>`;

  const floating = `<a class="fab" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="${esc(L.aria.fab + ' ' + nt)}">${icon('wa')}<span class="fl" aria-hidden="true"><span>${esc(L.actions.whatsapp)}</span></span></a>
<nav class="mbar" aria-label="${esc(L.aria.mobileBar)}">
  <a href="${esc(C.phone.tel)}" aria-label="${esc(L.aria.call)}">${icon('call')}<span>${esc(L.actions.call)}</span></a>
  <a class="wa" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="${esc(L.aria.whatsapp + ' ' + nt)}"><span class="ring">${icon('wa')}</span><span>${esc(L.actions.whatsapp)}</span></a>
  <a href="${esc(K.directions)}" target="_blank" rel="noopener" aria-label="${esc(L.aria.directions + ' ' + nt)}">${icon('dir')}<span>${esc(L.actions.directions)}</span></a>
</nav>
<div class="toast" role="status" aria-live="polite" aria-atomic="true">${icon('check')}<span></span></div>
<script type="application/json" id="cfg">${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>
<script src="${base}assets/app.js?v=${assets.jsHash}" defer></script>`;

  return `${head}
<body>
${header}
<main id="main" tabindex="-1">
${hero}
${doctor}
${principle}
${consultation}
${scope}
${visit}
${faq}
${cta}
</main>
${footer}
${floating}
</body>
</html>
`;
}

export function render404(ctx) {
  const { site, assets, fonts } = ctx;
  const root = new URL(site.site.url).pathname.replace(/\/?$/, '/');
  const E = site.en.notFound, I = site.hi.notFound;
  return `<!doctype html>
<html lang="en-IN" class="l-en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(E.title)} · ${esc(site.clinic.name.en)}</title>
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light">
<link rel="icon" href="${root}assets/brand/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fonts.map((f) => `<link rel="stylesheet" href="${esc(f)}">`).join('\n')}
<link rel="stylesheet" href="${root}assets/styles.css?v=${assets.cssHash}">
</head>
<body class="nf">
<main class="wrap nf-in">
  ${ctx.art.logo}
  <h1 class="h2">${esc(E.title)}</h1><p>${esc(E.text)}</p><p><a class="btn btn-p" href="${root}" data-lang="en">${esc(E.back)}</a></p>
  <h2 class="h2" lang="hi">${esc(I.title)}</h2><p lang="hi">${esc(I.text)}</p><p><a class="btn btn-o" lang="hi" href="${root}hi/" data-lang="hi">${esc(I.back)}</a></p>
  <p class="nf-c"><a href="${esc(site.clinic.phone.tel)}">${esc(site.clinic.phone.display)}</a> · <a href="${esc(site.links.whatsapp)}" target="_blank" rel="noopener">WhatsApp<span class="sr"> ${esc(site.en.aria.newTab)}</span></a></p>
</main>
<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-lang]');if(a)try{localStorage.setItem('shc-lang',a.getAttribute('data-lang'))}catch(x){}})</script>
</body>
</html>
`;
}
