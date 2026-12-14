# Dr. Sharad Homoeo Clinic — website

The website of **Dr. Sharad Homoeo Clinic**, 7A, Beli Road, Jagram Chauraha, New Katra, Prayagraj
(Dr. Sharad Shyam Dwivedi, BHMS, MD (Hom)). It is a plain static site in English and Hindi:

- `public/index.html` (English) and `public/hi/index.html` (Hindi), plus a bilingual 404 page, `robots.txt`,
  `sitemap.xml`, a web manifest, favicons, link-preview images and a contact card (`dr-sharad-homoeo-clinic.vcf`).
- No forms, no cookies, no analytics, no third-party scripts. The only outside requests are Google Fonts
  and the Google map, which loads **only after the visitor presses "Show the Google map"** (Google then receives the
  site's address only, not the page address). The footer privacy note says this, and that the language choice is kept
  on the visitor's device.
- Everything is generated from one file, `content/site.json`, by `node build.mjs`. There is nothing to install.

## Folder layout

| Path | What it is |
|---|---|
| `content/site.json` | **The only file you normally edit.** Facts, phone, address, hours, links, the indexing switch and every English/Hindi sentence on the site (including button labels, screen-reader labels, messages and the WhatsApp greeting). |
| `src/template.mjs` | Page structure (HTML templates). |
| `src/styles.css` | Design: colours, type, layout. |
| `src/app.js` | Small browser script (see "How the site behaves"). |
| `src/lib/hours.mjs` | Opening-hours logic, shared by the build and the browser. |
| `src/art/` | Botanical illustrations. |
| `src/assets/brand/` | Logo, favicons and app icons. |
| `src/assets/img/` | Doctor's portrait (several sizes). |
| `src/assets/og/` | Link-preview images (1200 × 630) for WhatsApp/Facebook, one per language. |
| `build.mjs` | Build script and content checker. |
| `public/` | **Generated** — do not edit by hand; it is deleted and rebuilt every time. |

## Editing content

Open `content/site.json` in any text editor, change the text between the quotes, save, then run the build.

- **Hours** live only in `hours.weekly` (24-hour `"HH:MM"`, a list of sessions per day, `[]` for a closed day).
  The Visit hours table, the one "Open now / Closed now" line, the contact card and the search-engine data all
  read from here. Never type clock times into the copy (the build stops if you do).
  `hours.closingSoonMinutes` sets when "Closing soon" appears (30 minutes before closing).
- **Phone** lives in `clinic.phone`. All its fields must describe the same number; the build checks this.
- **Copy**: every visible sentence is under `"en"` and `"hi"`. Both must have the same keys (only
  `hero.headline` and `time` may differ). Words in `{curly braces}` are filled in automatically.
- **Registration number**: fill `clinic.registration.number` (and `authority`) and the "Regd. No." line appears
  in the footer. It stays hidden while the field is empty.
- Keys that start with `_` (`_review`, `_sources`, `_note`…) are notes for editors and never appear on the site.

### Content rules (enforced by the build)

The site must read as a factual professional announcement (NCH professional-conduct rules, Drugs & Magic
Remedies Act, ASCI). `node build.mjs` **stops with an error** if the copy (English or Hindi) contains any of a
list of common words and phrases of these kinds (a safety net, not a guarantee: read every new sentence against
these rules yourself):

- superlatives or titles: "best", "top", "No. 1", "expert", "specialist", "renowned", "सर्वश्रेष्ठ", "बेस्ट"…
- cure / outcome / safety claims: "cure", "guaranteed", "permanent", "100%", "no side effects", "रामबाण",
  "जड़ से", "गारंटी"…
- ratings, reviews, testimonials, prices, fees, discounts or offers;
- names of diseases or conditions, and the terms of the Drugs & Magic Remedies Act schedule (uterus, menstruation,
  breast, baldness, height, memory …). The only exception is the family-approved names in the two "Who we see"
  cells, Women's health and Skin and hair (see [Family decisions](#family-decisions)): an explicit allow-list in
  `build.mjs` (`CONDITION_ALLOW`, keyed by cell id and field) permits exactly those names in exactly those fields.
  Claim words stay banned there too, and the cells must keep the neutral "Consultations for …" wording and the
  safety line;
- phone numbers that differ from `clinic.phone`, hard-coded clock times, or hours that contradict the copy;
- repeated information: the qualifications, the years in practice, each set of clinic hours and the address (street
  line, PIN code) must each be printed exactly once per page.

The only exception is the attributed Hahnemann quotation in `quote` (Organon of Medicine, §2), which is shown as
the classical ideal the clinic follows, never as a promise (the text after it says so). Only the quotation itself
(`quote.*.text` / `fullText`) is exempt; its author and work lines are checked like any other copy. Because it bypasses
the rules, the English text must match Boericke's translation word for word and the Hindi text is pinned by a hash
(`QUOTE_HI_SHA` in `build.mjs`): a change to it needs the family's approval and a new hash (the error prints it).
Matching uses whole words, so "stop" does not trigger "top"; Hindi stems (गारंटी, चमत्कार, विशेषज्ञ, प्रसिद्ध …) also
match with any ending, and फ / फ़ (with or without the nukta) count as the same letter.

## Family decisions

Recorded with their dates in `content/site.json` → `_decisions` (all on 2026-12-14):

- **Spelling**: "Dr. Sharad Homoeo Clinic". The Google Maps and Justdial links keep their old "Homeo" spelling, and
  the search-engine data lists the old names as alternate names, on purpose.
- **Fees** stay off the website. **Search indexing** stays ON.
- **Hours**, confirmed by Dr. Dwivedi: Monday–Saturday 11 AM – 3 PM and 6:30 PM – 10 PM; Sunday 11:30 AM – 3 PM
  (one shift).
- **Conditions**: "Who we see" names Women's health (uterine fibroids, ovarian cysts, irregular menstruation, breast
  fibroadenoma) and Skin and hair (acne, eczema, psoriasis, seborrhoea, nail fungus, hair fall), worded neutrally
  ("Consultations for …"), with a line asking patients to keep up gynaecologist check-ups and to have any new breast
  lump examined promptly. The family chose this after being told that the women's conditions are on the Drugs and
  Magic Remedies (Objectionable Advertisements) Act 1954 schedule and that the NCH circular of January 2026 targets
  such advertising; the doctor accepts that risk. To change these names, change `CONDITION_ALLOW` in `build.mjs` too.
- **No repeats** (the doctor's request): each piece of information appears once. Qualifications and years in
  practice: the doctor's credentials. Hours: the Visit hours table, plus one live open/closed line in the hero.
  Full address: Visit, plus one short line in the footer. Phone number as text: the footer and the Call buttons.
  Buttons (WhatsApp, Call, Directions) may repeat. The build checks this.

## Build

Requires Node.js 20 or newer. No `npm install` is needed.

```sh
node build.mjs
```

The build checks the content, deletes `public/`, regenerates every page and file, then checks the output
(broken local links, missing images, iframes or forms in the HTML, third-party scripts, rating or price markup,
page weight). It prints a short summary and exits with an error if anything is wrong. Warnings (for example
"hours not yet confirmed") do not stop the build. The output is deterministic: the only date in it is the © year.

## Preview locally

Open `public/index.html` in a browser (double-click it). All paths are relative, so the English page, the Hindi
page, images and the language switch work straight from the folder.

- Add `?now=` with an Indian date and time to see the open/closed line at any moment, e.g.
  `index.html?now=2026-12-13T19:00` (a Sunday evening: "Closed now · opens tomorrow at 11 AM"). This works only
  in the folder preview (`file://`); the live site ignores `?now=`, so a forwarded test link can never show a made-up
  "Open now".
- The 404 page uses site-root paths, so it only looks right on the live site.
- If you once switched to Hindi, the English page will open the Hindi page on your next visit (see below). Click
  "EN" to switch back.

## How the site behaves

- **Open / closed line**: worked out in Indian time (Asia/Kolkata) whatever the visitor's own time zone:
  "Open now · until 3 PM", "Closing soon · until 3 PM" (last 30 minutes), "Closed now · opens today at 6:30 PM",
  "Closed now · opens tomorrow at 11 AM". It is shown once, in the hero card (above its WhatsApp / Call / Directions buttons on tablets and computers). At night and on Sunday evening it always says closed. Hindi uses
  "सुबह / दोपहर / शाम / रात … बजे" with 0–9 digits. The line refreshes every 30 seconds.
- **WhatsApp** buttons open a chat with a greeting in the page's language. WhatsApp is for appointments only; the
  FAQ answer "Can I consult on WhatsApp?" says so, with "For emergencies, please go to the nearest hospital."
- **Copy number / Copy address** use the clipboard, with an older fallback for old phones. The icon briefly turns
  into a check mark. If copying is impossible, the message shows the number or address so it can be written down.
  The copied address starts with the clinic's name.
- **Share** opens the phone's share sheet (text with the phone number, plus the link). Without one, it copies
  the text and link instead.
- **Save contact** opens the contact card on the phone (name, phone, address, website, and a note with the hours
  and the WhatsApp link); computers download it as a `.vcf` file.
- **Map**: a drawn street plan is shown until the visitor presses "Show the Google map"; only then is Google Maps
  contacted.
- **Language switch** (EN | हिं in the header; "हिंदी में पढ़ें" / "Read in English" in the footer) opens the same section on the other page and remembers the choice in the browser
  (`localStorage`). Nobody is redirected on a first visit, and the Back button is never hijacked.
- **Phones** (760 px wide and narrower) always show a Call | WhatsApp | Directions bar at the bottom of the screen,
  from the first screen on; the hero card then holds only the open/closed line and the "Clinic hours" link, so the
  same buttons are not shown twice. **Tablets** show the buttons in the hero card and slide the bar in whenever those
  buttons are not fully on screen. **Wide screens** (1424 px and wider) get a floating WhatsApp button after the hero.
  Keyboard focus never stops behind the bar, and a hidden bar cannot be reached by keyboard or screen reader. The
  menu also contains WhatsApp and Call.
- **Without JavaScript** everything is still readable and every link works (the bottom bar is always shown); only the
  copy/share/map buttons and the Menu button are hidden. Animations are switched off for visitors who ask their
  device for reduced motion.

## Deploy

### GitHub Pages (current)

`.github/workflows/pages.yml` runs on every push to `main`: it runs `node build.mjs` and publishes `public/`.
If the build fails (for example a banned word was added), nothing is published and the previous version stays live.
The test address is <https://sharadhomeoclinic.github.io>.

### Cloudflare Pages (alternative)

Create a Pages project from the repository with **Build command** `node build.mjs`, **Build output directory**
`public`, and Node 20 or newer (environment variable `NODE_VERSION=22`). Custom domains are added in the Pages
project under **Custom domains**.

## Custom domain (search indexing is already on)

Search indexing has been ON for the GitHub Pages address since 2026-12-14 (family decision; `site.indexing` is
`true`). To take the site out of search engines again, set `site.indexing` to `false`: that adds a `noindex` tag and
closes `robots.txt`.

1. In `content/site.json` set `site.url` to the final address (e.g. `https://sharadhomoeoclinic.in`) and leave
   `site.indexing` at `true`. This points the canonical links, language alternates, sitemap, link previews,
   search-engine data and contact card at the new address.
2. GitHub → repository **Settings → Pages → Custom domain**: enter the domain and tick **Enforce HTTPS**.
   At the domain registrar add a `CNAME` record for `www` pointing to `sharadhomeoclinic.github.io`, and for the
   bare domain the four GitHub Pages `A` records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153`).
3. Run `node build.mjs`, commit and push.

### Google Search Console

The Search Console verification file in `src/root/` (HTML-file method) is copied unchanged into `public/`.
For the custom domain, or to use the "HTML tag" method instead:

1. Search Console → **Add property** → **URL prefix** → `https://sharadhomeoclinic.github.io/` (or the new domain).
2. Choose **HTML tag** and copy only the code inside `content="…"` (for example `AbC123xyz`, not the whole
   `<meta …>` tag) into `site.googleSiteVerification` in `content/site.json`. The build stops with an error if the
   field holds anything else.
3. Run `node build.mjs`, commit and push; wait for the deployment, then press **Verify**.
4. In Search Console open **Sitemaps** and submit `sitemap.xml`.

## Launch checklist

- [x] Family confirms the clinic hours (Dr. Dwivedi, 2026-12-14; `hours.confirmedByFamily` is `true`).
- [ ] Update the hours on the Google Business Profile to match (Google still shows the older hours).
- [ ] Family confirms the doctor's bio and the FAQ answers (see `_review` in `site.json`).
- [ ] Add the registration number and registering board (`clinic.registration`).
- [ ] Custom domain (section above). Search indexing is already on.
- [ ] Add the website address to the clinic's Google Business Profile.
- [ ] Add the site to Google Search Console and submit `sitemap.xml`.
- [ ] Check the WhatsApp and Facebook link previews (the images in `src/assets/og/`; replace them with any
      1200 × 630 JPEG if the name, phone or address ever changes).
- [ ] On a real phone: WhatsApp, Call, Directions, Save contact, Copy and Share, the map button, both languages.
- [ ] Revoke the temporary access token used to set up the repository and deployment.
