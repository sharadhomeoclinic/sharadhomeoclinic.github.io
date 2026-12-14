#!/usr/bin/env node
// Dr. Sharad Homoeo Clinic — static site build.
//   node build.mjs        (Node >= 20, no dependencies)
// Reads content/site.json + src/, lints the content, and regenerates public/.
// Exits non-zero if the content lint or the output checks fail.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as H from './src/lib/hours.mjs';
import { renderPage, render404 } from './src/template.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'public');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const site = JSON.parse(read('content/site.json'));
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const pages = {};
let css = '';
let js = '';

// ───────────────────────────── 1. CONTENT LINT ─────────────────────────────
// Word-boundary matching that also works for Devanagari (\b is ASCII-only).
const NFC = (s) => String(s).normalize('NFC');
const termRx = (list) => new RegExp('(?<![\\p{L}\\p{M}\\p{N}])(?:' + list.map(NFC).join('|') + ')(?![\\p{L}\\p{M}\\p{N}])', 'giu');

const BANNED_CLAIMS = termRx([
  // superlatives, rankings, titles
  'best', 'top', 'no\\.? ?1', 'number ?one', '#1', 'renowned', 'experts?', 'expertise', 'leading', 'famous', 'world[- ]class', 'unmatched', 'finest',
  'specialists?', 'speciality', 'specialty', 'multi-?speciality', 'multi-?specialist', 'super[- ]speciality', 'best among the rest',
  // cure / outcome / safety claims
  'cures?', 'cured', 'curing', 'curative', 'guarantee[ds]?', 'permanent(?:ly)?', '100 ?%', 'root[- ]cause', 'no side[- ]effects?', 'side[- ]effect[- ]free',
  'without side[- ]effects?', 'completely safe', 'safe(?:st)?', 'miracle', 'miraculous', 'magic(?:al)?', 'last hope',
  '(?:govt|government|nch|ayush)[- ]approved', 'approved by',
  // Hindi
  'रामबाण', 'जड़ से', 'पक्का इलाज', 'स्थायी इलाज', 'स्थायी', 'गारंटी', 'सर्वश्रेष्ठ', 'बेस्ट', 'शर्तिया', 'चमत्कार', 'चमत्कारी', 'विशेषज्ञ', 'स्पेशलिस्ट',
  'मल्टी ?स्पेशलिटी', 'नंबर ?1', 'नं\\. ?1', 'प्रसिद्ध', 'मशहूर', 'सबसे अच्छ[ाेी]', 'साइड ?इफ़ेक्ट', 'साइड ?इफेक्ट', 'दुष्प्रभाव', 'सुरक्षित', 'क्योर', 'अचूक'
]);
const BANNED_COMMERCE = termRx([
  'ratings?', 'rated', 'stars?', '★', '☆', '\\d(?:\\.\\d)? ?/ ?5', 'out of 5', 'testimonials?', 'patient reviews?', 'google reviews?', 'customer reviews?', '5[- ]star',
  'aggregaterating', '₹', 'rs\\.? ?\\d+', 'inr ?\\d+', 'fees?', 'prices?', 'pricing', 'costs?', 'discounts?', 'special offers?', 'offer price', 'limited offer',
  'free camp', 'free consultation', 'free check-?up', 'packages?', 'cashback',
  'रेटिंग', 'स्टार', 'रिव्यू', 'फ़ीस', 'फीस', 'शुल्क', 'मुफ़्त', 'मुफ्त', 'फ्री', 'फ़्री', 'छूट', 'ऑफ़र', 'ऑफर', 'पैकेज', 'रुपये', 'रु\\.'
]);
const BANNED_CONDITIONS = termRx([
  'diabetes', 'diabetic', 'obesity', 'weight loss', 'blood pressure', 'hypertension', 'thyroid', 'goitre', 'goiter', 'kidney stones?', 'gall ?stones?', 'pcos', 'pcod',
  'infertility', 'sterility', 'impotence', 'sexual', 'arthritis', 'rheumatism', 'rheumatic', 'gout', 'leucoderma', 'leukoderma', 'vitiligo', 'epilepsy', 'paralysis',
  'cancer', 'tumou?rs?', 'prostate', 'piles', 'ha?emorrhoids', 'asthma', 'migraine', 'psoriasis', 'eczema', 'acne', 'allerg(?:y|ies|ic)', 'sinusitis', 'hair ?fall',
  'dandruff', 'ibs', 'acidity', 'autism', 'adhd', 'depression', 'anxiety', 'insomnia', 'cataract', 'glaucoma', 'deafness', 'fevers?',
  'मधुमेह', 'डायबिटीज़?', 'शुगर', 'मोटापा', 'ब्लड ?प्रेशर', 'बीपी', 'थायरॉइड', 'थायराइड', 'घेंघा', 'पथरी', 'बवासीर', 'कैंसर', 'ट्यूमर', 'गठिया', 'सफ़ेद दाग', 'सफेद दाग',
  'ल्यूकोडर्मा', 'मिर्गी', 'लकवा', 'बाँझपन', 'बांझपन', 'नपुंसकता', 'यौन', 'प्रोस्टेट', 'दमा', 'अस्थमा', 'माइग्रेन', 'सोरायसिस', 'एक्ज़िमा', 'एक्जिमा', 'मुँहासे', 'मुंहासे',
  'एलर्जी', 'साइनस', 'बाल झड़ना', 'रूसी', 'एसिडिटी', 'बुखार'
]);
const RULES = [
  ['banned claim', BANNED_CLAIMS],
  ['rating/review/price', BANNED_COMMERCE],
  ['condition name', BANNED_CONDITIONS]
];
const HARDCODED_TIME = [/(?<![\p{L}\p{N}])\d{1,2}(?::\d{2})? ?(?:am|pm|a\.m\.|p\.m\.)(?![\p{L}])/iu, /(?:सुबह|दोपहर|शाम|रात) ?\d{1,2}/u, /\d{1,2} ?बजे/u];
const PHONE_RX = /(?<![\d])(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?![\d])/g;
const digits = (s) => String(s).replace(/\D/g, '');

const EXCLUDED_TOP = new Set(['quote', '_sources', '_about', '_review']);
function collectStrings(node, p, out) {
  if (typeof node === 'string') out.push({ path: p, value: node });
  else if (Array.isArray(node)) node.forEach((v, i) => collectStrings(v, `${p}[${i}]`, out));
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('_')) continue; // editor notes (_review, _note, _formatHelp …)
      if (!p && EXCLUDED_TOP.has(k)) continue;
      collectStrings(v, p ? `${p}.${k}` : k, out);
    }
  }
  return out;
}
function scanText(where, text) {
  const t = NFC(text);
  for (const [label, rx] of RULES) {
    rx.lastIndex = 0;
    let m;
    while ((m = rx.exec(t))) err(`${label} "${m[0]}" in ${where}: …${t.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).replace(/\s+/g, ' ')}…`);
  }
}
const get = (obj, p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

function lintContent() {
  const strings = collectStrings(site, '', []);
  for (const s of strings) scanText(`content ${s.path}`, s.value);

  // Required facts.
  const required = [
    'site.url', 'clinic.name.en', 'clinic.name.hi', 'clinic.shortName.en', 'clinic.shortName.hi', 'clinic.doctor.en', 'clinic.doctor.hi',
    'clinic.qualifications.en', 'clinic.qualifications.hi', 'clinic.role.en', 'clinic.role.hi', 'clinic.phone.e164', 'clinic.phone.display',
    'clinic.phone.local', 'clinic.phone.tel', 'clinic.phone.whatsapp', 'clinic.address.streetAddress', 'clinic.address.addressLocality',
    'clinic.address.addressRegion', 'clinic.address.postalCode', 'clinic.address.en.oneLine', 'clinic.address.hi.oneLine', 'clinic.landmark.en',
    'clinic.landmark.hi', 'clinic.geo.lat', 'clinic.geo.lng', 'links.whatsapp', 'links.directions', 'links.mapsListing', 'links.mapEmbed', 'links.justdial',
    'quote.en.text', 'quote.en.fullText', 'quote.en.author', 'quote.en.work', 'quote.hi.text', 'quote.hi.fullText', 'quote.hi.author', 'quote.hi.work',
    'en.whatsappMessage', 'hi.whatsappMessage', 'en.footer.disclaimer', 'hi.footer.disclaimer', 'en.footer.privacy', 'hi.footer.privacy',
    'en.visit.appointmentsNote', 'hi.visit.appointmentsNote'
  ];
  for (const p of required) {
    const v = get(site, p);
    if (v === undefined || v === null || String(v).trim() === '') err(`missing required fact: ${p}`);
  }
  if (!/emergenc/i.test(site.en.visit.appointmentsNote || '')) err('en.visit.appointmentsNote must mention emergencies');
  if (!/आपात/.test(site.hi.visit.appointmentsNote || '')) err('hi.visit.appointmentsNote must mention emergencies (आपात स्थिति)');

  // Phone consistency.
  const ph = site.clinic.phone;
  const num = digits(ph.e164);
  if (!/^91[6-9]\d{9}$/.test(num)) err(`clinic.phone.e164 is not an Indian mobile number: ${ph.e164}`);
  if (ph.tel !== `tel:${ph.e164}`) err(`clinic.phone.tel (${ph.tel}) must be "tel:${ph.e164}"`);
  if (digits(ph.whatsapp) !== num) err('clinic.phone.whatsapp does not match e164');
  if (digits(ph.display) !== num) err('clinic.phone.display does not match e164');
  if (digits(ph.local) !== num.slice(2)) err('clinic.phone.local does not match e164');
  if (site.links.whatsapp !== `https://wa.me/${num}`) err(`links.whatsapp must be https://wa.me/${num}`);
  for (const s of strings) {
    for (const m of s.value.matchAll(PHONE_RX)) {
      const d = digits(m[0]);
      if ((d.length === 12 ? d.slice(2) : d) !== num.slice(2)) err(`phone number "${m[0]}" in ${s.path} differs from clinic.phone`);
    }
  }

  // Hours consistency.
  const hrs = site.hours;
  if (hrs.timezone !== 'Asia/Kolkata') warn(`hours.timezone is ${hrs.timezone}`);
  if (!(hrs.closingSoonMinutes > 0)) err('hours.closingSoonMinutes must be a positive number');
  for (const d of H.WEEK_ORDER) {
    const list = hrs.weekly[d];
    if (!Array.isArray(list)) { err(`hours.weekly.${d} missing (use [] for closed days)`); continue; }
    let prev = -1;
    for (const r of list) {
      if (!Array.isArray(r) || r.length !== 2 || !r.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) { err(`hours.weekly.${d}: bad session ${JSON.stringify(r)} (use "HH:MM")`); continue; }
      const [a, b] = r.map(H.toMin);
      if (a >= b) err(`hours.weekly.${d}: session ${r.join('-')} ends before it starts`);
      if (a < prev) err(`hours.weekly.${d}: sessions overlap or are not in order`);
      prev = b;
    }
  }
  if (!H.WEEK_ORDER.some((d) => (hrs.weekly[d] || []).length)) err('hours.weekly: the clinic is never open');
  for (const s of strings) {
    if (/^(en|hi)\.time\./.test(s.path)) continue;
    for (const rx of HARDCODED_TIME) if (rx.test(s.value)) err(`hard-coded clock time in ${s.path} ("${s.value}") — hours must come only from hours.weekly (use {sundayHours}-style templates)`);
  }
  const sundayEvening = (hrs.weekly.sun || []).some(([a]) => H.toMin(a) >= 16 * 60);
  const claimsSunClosedEvening = strings.some((s) => /closed on sunday evenings?/i.test(s.value) || /रविवार शाम को क्लीनिक बंद/.test(s.value));
  if (claimsSunClosedEvening && sundayEvening) err('copy says the clinic is closed on Sunday evenings, but hours.weekly.sun has an evening session');

  // en / hi key parity (hero.headline and time may differ).
  const keys = (o, p = '', out = new Set()) => {
    if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) { if (k.startsWith('_')) continue; const q = p ? `${p}.${k}` : k; if (q === 'hero.headline' || q === 'time') continue; out.add(q); keys(v, q, out); }
    else if (Array.isArray(o)) o.forEach((v, i) => keys(v, `${p}[${i}]`, out));
    return out;
  };
  const ke = keys(site.en), kh = keys(site.hi);
  for (const k of ke) if (!kh.has(k)) err(`hi is missing key ${k}`);
  for (const k of kh) if (!ke.has(k)) err(`en is missing key ${k}`);
  if (site.hours.confirmedByFamily !== true) warn('hours.confirmedByFamily is false — confirm the clinic hours with the family before launch');
  if (!site.clinic.registration?.number) warn('clinic.registration.number is empty — the "Regd. No." footer line is hidden until it is filled');
}

// ───────────────────────────── 2. HELPERS ─────────────────────────────
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
const write = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const copy = (from, toRel) => { const f = path.join(OUT, toRel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(from, f); };
const siteRoot = site.site.url.replace(/\/$/, '');
const abs = (p) => siteRoot + p;

function minifyCss(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').replace(/\s*([{};])\s*/g, '$1').replace(/,\s+/g, ',').replace(/:\s+/g, ':').replace(/;}/g, '}').trim() + '\n';
}

function inlineSvg(file, cls) {
  return fs.readFileSync(path.join(SRC, file), 'utf8')
    .replace(/<\?xml[^>]*>/, '').replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg\b([^>]*?)\s(?:width|height)="[^"]*"/, '<svg$1').replace(/<svg\b([^>]*?)\s(?:width|height)="[^"]*"/, '<svg$1')
    .replace('<svg ', `<svg class="${cls}" aria-hidden="true" focusable="false" `)
    .replace(/>\s+</g, '><').trim();
}

// Botanical art (concept A) becomes self-contained SVG image files with their own styles,
// so the pages stay light; the closing-band Calendula is cream linework only, drawn in once.
const BOT_CSS = (plate) => `svg{--k:2;--plate:${plate};--ink-c:#2E4419;overflow:visible}.pp{fill:var(--plate)}.ws{fill:#9DAE5C;opacity:.34}.wg{fill:#C9A66B;opacity:.4}.wd{fill:#9C7B43;opacity:.34}.ink,.vn,.mr,.pv,.hr,.dt,.ca{fill:none;stroke:var(--ink-c);stroke-linejoin:round;stroke-linecap:round}.ink{stroke-width:calc(var(--k)*1px)}.vn{stroke-width:calc(var(--k)*.55px);opacity:.62}.mr{stroke-width:calc(var(--k)*.8px);opacity:.85}.pv{stroke-width:calc(var(--k)*.45px);opacity:.5}.hr{stroke-width:calc(var(--k)*.5px);opacity:.6}.dt{stroke-width:calc(var(--k)*1.55px);opacity:.9}.ca{stroke-width:calc(var(--k)*1.1px)}.tape{fill:#E7DAB9;fill-opacity:.6;stroke:#C9B489;stroke-opacity:.3;stroke-width:calc(var(--k)*.4px)}.tw{fill:url(#ln)}.lw{fill:none;stroke:#9F8452;stroke-opacity:.2;stroke-width:.8}.db{fill:none;stroke:#C9A66B;stroke-width:calc(var(--k)*3.2px);stroke-linecap:round}.gl{fill:none;stroke:#C9A66B;stroke-width:calc(var(--k)*1.2px);stroke-linecap:round}.ico .ink{stroke-width:calc(var(--k)*1.3px)}.ico .pv{stroke-width:calc(var(--k)*.9px);opacity:.75}.ico .mr,.ico .vn{stroke-width:calc(var(--k)*.8px)}.ico .db{stroke-width:calc(var(--k)*2.6px)}`;
const LINE_CSS = 'use{fill:none;stroke:#EFE6CE;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1;stroke-dashoffset:0}.ink{stroke-width:1.8px}.mr{stroke-width:1.6px;opacity:.85}.vn{stroke-width:1.1px;opacity:.6}.pv{stroke-width:.9px;opacity:.5}.hr{stroke-width:1px;opacity:.6}@media (prefers-reduced-motion:no-preference){use{animation:draw 3s cubic-bezier(.45,.05,.25,1) both}use:nth-child(3n+2){animation-delay:.3s}use:nth-child(3n){animation-delay:.6s}}@keyframes draw{from{stroke-dashoffset:1}}';
const standalone = (svg, css) => svg.trim().replace(/^<svg\b/, '<svg xmlns="http://www.w3.org/2000/svg"').replace(/\s(?:aria-hidden|focusable)="[^"]*"/g, '').replace('>', `><style>${css}</style>`) + '\n';
// Tape strips become warm translucent linen: torn short ends and a fine weave (two strips per plate at most).
function linen(svg) {
  let n = 0;
  const out = svg.replace(/<rect class="tape" x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" transform="([^"]+)"\/>/g, (m, x, y, w, h, tr) => {
    if (++n > 2) return '';
    [x, y, w, h] = [x, y, w, h].map(Number);
    const k = Math.max(5, Math.round(h / 2.6)), dy = h / k, f = (v) => +v.toFixed(1);
    let d = `M${f(x + 1)} ${f(y)}H${f(x + w - 1)}`;
    for (let i = 1; i <= k; i++) d += `L${f(x + w - (i % 2 ? 1.2 + (i % 3) * 0.5 : 0))} ${f(y + i * dy)}`;
    d += `H${f(x + 1)}`;
    for (let i = k - 1; i >= 0; i--) d += `L${f(x + (i % 2 ? 1.4 + (i % 3) * 0.4 : 0))} ${f(y + i * dy)}`;
    return `<g transform="${tr}"><path class="tape" d="${d}Z"/><path class="tw" d="${d}Z"/></g>`;
  });
  return out.replace('<defs>', '<defs><pattern id="ln" width="3" height="3" patternUnits="userSpaceOnUse"><path class="lw" d="M0 .75h3M.75 0v3"/></pattern>');
}
function buildArt() {
  const src = (f) => fs.readFileSync(path.join(SRC, 'art', f), 'utf8').trim();
  const calendula = src('plate-calendula.svg');
  write('assets/art/plate-calendula.svg', standalone(linen(calendula), BOT_CSS('#FDFAF2')));
  write('assets/art/plate-tulsi.svg', standalone(linen(src('plate-tulsi.svg')), BOT_CSS('#FDFAF2')));
  write('assets/art/wreath.svg', standalone(src('wreath.svg'), BOT_CSS('#FAF6EC')));
  src('cabinet-icons.svg').split('\n').filter(Boolean).forEach((svg, i) => write(`assets/art/icon-${i + 1}.svg`, standalone(svg, BOT_CSS('#F2EBDB'))));
  const defs = calendula.match(/<defs>[\s\S]*?<\/defs>/)[0].replace(/<path id="(c[0-9a-z]+)"/g, '<path id="$1" pathLength="1"');
  const strokes = [...calendula.matchAll(/<use href="#(c[0-9a-z]+)" class="(ink|mr|vn|pv|hr)"\/>/g)].map((m) => `<use href="#${m[1]}" class="${m[2]}"/>`).join('');
  write('assets/art/calendula-line.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 940"><style>${LINE_CSS}</style>${defs}<g transform="translate(720 0) scale(-1 1)">${strokes}</g></svg>\n`);
  return { logo: inlineSvg('assets/brand/logo-mark.svg', 'seal') };
}

const FONT_LATIN = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,600&display=swap';
const FONT_HI = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Mukta:wght@400;600&family=Tiro+Devanagari+Hindi&display=swap';
function fontsFor(page) {
  if (page === 'hi') return [FONT_HI];
  const subset = (family, text) => `https://fonts.googleapis.com/css2?family=${family}&display=swap&text=${encodeURIComponent([...new Set([...text])].join(''))}`;
  // The English page shows a few Devanagari words (wordmark, language switch): load only those glyphs.
  const deva = site.clinic.name.hi + site.en.lang.other + site.en.lang.otherFull;
  if (page === '404') { const N = site.hi.notFound; return [FONT_LATIN, subset('Tiro+Devanagari+Hindi', deva + N.title), subset('Mukta:wght@400;600', N.text + N.back)]; }
  return [FONT_LATIN, subset('Tiro+Devanagari+Hindi', deva)];
}

const SCHEMA_DAYS = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
function jsonLd(lang) {
  const C = site.clinic, K = site.links, L = site[lang], other = lang === 'en' ? 'hi' : 'en';
  const spec = [];
  for (const row of H.groupWeek(site.hours.weekly)) for (const [opens, closes] of row.sessions) spec.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: row.days.map((d) => SCHEMA_DAYS[d]), opens, closes });
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic', '@id': abs('/#clinic'), name: C.name[lang], alternateName: [...new Set([C.name[other], ...((C.alternateNames && C.alternateNames.en) || []), ...((C.alternateNames && C.alternateNames.hi) || [])])].filter((n) => n !== C.name[lang]), description: L.meta.jsonLdDescription,
        url: abs(site.site.paths[lang]), telephone: C.phone.e164, image: abs(`/assets/og/og-${lang}.jpg`), logo: abs('/assets/brand/icon-512.png'),
        address: { '@type': 'PostalAddress', streetAddress: C.address.streetAddress, addressLocality: C.address.addressLocality, addressRegion: C.address.addressRegion, postalCode: C.address.postalCode, addressCountry: C.address.addressCountry },
        geo: { '@type': 'GeoCoordinates', latitude: C.geo.lat, longitude: C.geo.lng },
        hasMap: K.mapsListing, sameAs: [K.mapsListing, K.justdial], openingHoursSpecification: spec,
        contactPoint: { '@type': 'ContactPoint', contactType: 'appointments', telephone: C.phone.e164, availableLanguage: ['English', 'Hindi'] },
        employee: { '@id': abs('/#doctor') }
      },
      {
        '@type': 'Person', '@id': abs('/#doctor'), name: C.doctor[lang], alternateName: C.doctor[other], honorificPrefix: 'Dr.',
        givenName: C.doctorGivenName, familyName: C.doctorFamilyName, jobTitle: C.role[lang], description: `${C.qualifications[lang]} · ${C.role[lang]}`,
        hasCredential: C.qualificationList.map((q) => ({ '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: `${q.code[lang]} — ${q.gloss[lang]}` })),
        image: abs('/assets/img/doctor-square-640.jpg'), worksFor: { '@id': abs('/#clinic') }
      }
    ]
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function vcard() {
  const C = site.clinic, L = site.en, T = L.time;
  const e = (s) => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const hours = H.groupWeek(site.hours.weekly).map((r) => `${L.days.short[r.days[0]]}${r.days.length > 1 ? '–' + L.days.short[r.days[r.days.length - 1]] : ''} ${H.fmtSessions(r.sessions, T)}`).join('; ');
  // English first (older phones may mis-read the Hindi), the Hindi name last.
  const note = `${C.doctor.en}, ${C.qualifications.en}. ${L.footer.hoursHeading}: ${hours}. ${L.status.holidayNote} ${L.actions.whatsapp}: ${site.links.whatsapp} · ${C.phone.display}. ${C.landmark.en}. ${L.visit.appointmentsNote} — ${C.name.hi}`;
  scanText('vCard NOTE', note);
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:;${e(C.name.en)};;;`, `FN:${e(C.name.en)}`, `ORG:${e(C.name.en)}`,
    `TITLE:${e(`${C.doctor.en}, ${C.qualifications.en} – ${C.role.en}`)}`,
    `TEL;TYPE=CELL,VOICE,pref:${C.phone.e164}`,
    `ADR;TYPE=WORK:;;${e(C.address.streetAddress)};${e(C.address.addressLocality)};${e(C.address.addressRegion)};${e(C.address.postalCode)};India`,
    `GEO:${C.geo.lat};${C.geo.lng}`, `URL:${siteRoot}/`, `NOTE:${e(note)}`, 'X-ABShowAs:COMPANY', 'END:VCARD'
  ];
  // Fold lines longer than 75 octets without splitting UTF-8 characters.
  const fold = (line) => {
    const out = []; let cur = ''; let bytes = 0;
    for (const ch of line) {
      const b = Buffer.byteLength(ch);
      if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch; bytes += b;
    }
    out.push(cur);
    return out.join('\r\n ');
  };
  return lines.map(fold).join('\r\n') + '\r\n';
}

// ───────────────────────────── 3. OUTPUT CHECKS ─────────────────────────────
function visibleText(html) {
  const attrs = [...html.matchAll(/\s(?:aria-label|alt|title|content)="([^"]*)"/g)].map((m) => m[1]);
  const text = html
    .replace(/<!--lint:quote-->[\s\S]*?<!--\/lint:quote-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  return (text + ' ' + attrs.join(' ')).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}
function checkPage(rel, html, { rootAbsolute = false } = {}) {
  scanText(rel, visibleText(html));
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join(' ');
  if (ld) scanText(`${rel} (JSON-LD)`, ld);
  if (/aggregateRating|"review"|ratingValue|reviewCount/i.test(html)) err(`${rel}: rating/review markup found`);
  if (/<form\b/i.test(html)) err(`${rel}: forms are not allowed`);
  if (/<iframe\b/i.test(html)) err(`${rel}: iframes must be created only after the visitor taps "load map"`);
  for (const m of html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)) if (/^(https?:)?\/\//.test(m[1])) err(`${rel}: third-party script ${m[1]}`);
  for (const m of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)) if (/^(https?:)?\/\//.test(m[1]) && !m[1].startsWith('https://fonts.googleapis.com/')) err(`${rel}: third-party stylesheet ${m[1]}`);
  for (const m of html.matchAll(/(?:tel:)(\+?\d+)/g)) if (digits(m[1]) !== digits(site.clinic.phone.e164)) err(`${rel}: tel link ${m[0]} differs from clinic.phone`);
  for (const m of html.matchAll(/wa\.me\/(\d+)/g)) if (m[1] !== digits(site.clinic.phone.e164)) err(`${rel}: WhatsApp link to ${m[1]} differs from clinic.phone`);
  // Every local reference must exist in public/ (pages must work over file:// and on GitHub Pages).
  const dir = path.dirname(path.join(OUT, rel));
  const refs = [];
  for (const m of html.matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)) refs.push(m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) for (const part of m[1].split(',')) refs.push(part.trim().split(/\s+/)[0]);
  for (const r0 of refs) {
    if (/^(?:[a-z]+:|\/\/|#)/i.test(r0)) continue;
    const r = r0.replace(/[?#].*$/, '');
    if (r.startsWith('/') && !rootAbsolute) { err(`${rel}: root-absolute path ${r0} breaks file:// previews — use a relative path`); continue; }
    const target = r.startsWith('/') ? path.join(OUT, r.slice(new URL(site.site.url).pathname.length - 1)) : path.join(dir, r || '.');
    const exists = fs.existsSync(target) && (fs.statSync(target).isFile() || fs.existsSync(path.join(target, 'index.html')));
    if (!exists) err(`${rel}: broken local reference ${r0}`);
  }
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) if ((html.match(new RegExp(`\\sid="${m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g')) || []).length > 1) { err(`${rel}: duplicate id "${m[1]}"`); break; }
}

// ───────────────────────────── 4. BUILD ─────────────────────────────
lintContent();
if (errors.length) finish();

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// Static assets.
for (const f of fs.readdirSync(path.join(SRC, 'assets/brand'))) copy(path.join(SRC, 'assets/brand', f), `assets/brand/${f}`);
const IMAGES = ['doctor-portrait-warm-480.webp', 'doctor-portrait-warm-480.jpg', 'doctor-portrait-warm-800.webp', 'doctor-portrait-warm-800.jpg', 'doctor-square-640.jpg'];
for (const f of IMAGES) copy(path.join(SRC, 'assets/img', f), `assets/img/${f}`);
for (const lang of site.site.languages) {
  const og = path.join(SRC, `assets/og/og-${lang}.jpg`);
  if (fs.existsSync(og)) copy(og, `assets/og/og-${lang}.jpg`);
  else warn(`src/assets/og/og-${lang}.jpg is missing — social previews will have no image`);
}

css = minifyCss(fs.readFileSync(path.join(SRC, 'styles.css'), 'utf8'));
// Light, safe JS slimming: drop whole-line comments and indentation only (no code is rewritten).
const slimJs = (src) => src.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//') && !/^\/\*.*\*\/$/.test(l)).join('\n');
const hoursLib = slimJs(fs.readFileSync(path.join(SRC, 'lib/hours.mjs'), 'utf8').replace(/^export\s+/gm, ''));
js = `/* Dr. Sharad Homoeo Clinic — generated by build.mjs from src/app.js + src/lib/hours.mjs */\n(function () {\n'use strict';\n${hoursLib}\n${slimJs(fs.readFileSync(path.join(SRC, 'app.js'), 'utf8'))}\n})();\n`;
write('assets/styles.css', css);
write('assets/app.js', js);
const assets = { cssHash: sha(css), jsHash: sha(js) };

const art = buildArt();
const year = new Date().getUTCFullYear();
for (const lang of site.site.languages) {
  const rel = lang === site.site.defaultLang ? 'index.html' : `${lang}/index.html`;
  const html = renderPage({ site, lang, art, H, year, assets, fonts: fontsFor(lang), jsonLd: jsonLd(lang) });
  write(rel, html);
  pages[rel] = html;
}
const nf = render404({ site, assets, fonts: fontsFor('404'), art });
write('404.html', nf);

write('robots.txt', site.site.indexing ? `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n` : 'User-agent: *\nDisallow: /\n');
const alt = Object.entries(site.site.htmlLang).map(([l, tag]) => `<xhtml:link rel="alternate" hreflang="${tag}" href="${abs(site.site.paths[l])}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${abs(site.site.paths[site.site.defaultLang])}"/>`;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${site.site.languages.map((l) => `<url><loc>${abs(site.site.paths[l])}</loc>${alt}</url>`).join('\n')}\n</urlset>\n`);
write('site.webmanifest', JSON.stringify({
  id: './', name: site.clinic.name.en, short_name: site.clinic.shortName.en, description: site.en.meta.description, lang: 'en-IN', dir: 'ltr',
  start_url: './', scope: './', display: 'browser',
  background_color: '#FAF6EC', theme_color: '#FAF6EC',
  icons: [
    { src: 'assets/brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'assets/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'assets/brand/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}, null, 2) + '\n');
write(site.site.vcardFile, vcard());
write('.nojekyll', '');
// Files that must sit unchanged at the site root (e.g. the Google Search Console verification file).
const ROOT_FILES = path.join(SRC, 'root');
if (fs.existsSync(ROOT_FILES)) for (const f of fs.readdirSync(ROOT_FILES)) copy(path.join(ROOT_FILES, f), f);

for (const [rel, html] of Object.entries(pages)) {
  checkPage(rel, html);
  const total = Buffer.byteLength(html) + Buffer.byteLength(css) + Buffer.byteLength(js);
  if (total > 130 * 1024) err(`${rel}: HTML+CSS+JS is ${(total / 1024).toFixed(1)} KB (budget ~120 KB)`);
  else if (total > 120 * 1024) warn(`${rel}: HTML+CSS+JS is ${(total / 1024).toFixed(1)} KB (budget ~120 KB)`);
}
checkPage('404.html', nf, { rootAbsolute: true });
finish();

function finish() {
  const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1) + ' KB';
  console.log('Dr. Sharad Homoeo Clinic — build');
  if (Object.keys(pages).length) {
    for (const [rel, html] of Object.entries(pages)) console.log(`  ${rel.padEnd(16)} ${kb(html)} html`);
    console.log(`  assets/styles.css ${kb(css)} · assets/app.js ${kb(js)}`);
  }
  for (const w of warnings) console.log(`  warn: ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`  ERROR: ${e}`);
    console.error(`\nBuild failed: ${errors.length} error(s).`);
    process.exit(1);
  }
  console.log(`  lint: ok (${warnings.length} warning(s)) · indexing: ${site.site.indexing ? 'ON' : 'off (noindex + robots Disallow)'}`);
  process.exit(0);
}
