# Dr. Sharad Homeo Clinic — website

The website of **Dr. Sharad Homeo Clinic**, 7A, Beli Road, Jagram Chauraha, New Katra, Prayagraj
(Dr. Sharad Shyam Dwivedi, BHMS, MD (Hom)). It is a plain static site in English and Hindi:

- `public/index.html` (English) and `public/hi/index.html` (Hindi), plus a 404 page, `robots.txt`,
  `sitemap.xml`, a web manifest and a downloadable contact card (`dr-sharad-homeo-clinic.vcf`).
- No forms, no cookies, no analytics, no third-party scripts. The only outside requests are Google Fonts
  and the Google map, which loads **only after the visitor taps "Tap to load the map"**.
- Everything is generated from one file, `content/site.json`, by `node build.mjs`.

## Folder layout

| Path | What it is |
|---|---|
| `content/site.json` | **The only file you normally edit.** Facts, phone, address, hours, links, the indexing switch and every English/Hindi sentence on the site. |
| `src/template.mjs` | Page structure (HTML templates). |
| `src/styles.css` | Design system: colours, type, layout. |
| `src/app.js` | Small browser script: open/closed status, copy and share buttons, map loading, floating WhatsApp button, mobile bar. |
| `src/lib/hours.mjs` | Opening-hours logic, shared by the build and the browser. |
| `src/art/` | Botanical illustrations. |
| `src/assets/brand/` | Logo, favicons and app icons. |
| `src/assets/img/` | Doctor's portrait (several sizes). |
| `src/assets/og/` | Link-preview images (1200 × 630) for WhatsApp/Facebook, one per language. |
| `build.mjs` | Build script and content checker. |
| `public/` | **Generated** — do not edit by hand; it is rebuilt from scratch every time. |

## Editing content

Open `content/site.json` in any text editor.

- **Hours** live only in `hours.weekly` (24-hour `"HH:MM"`, one list of sessions per day, `[]` for a closed day).
  The hours table, the "Open now / Closed now" line, the footer, the contact card and the search-engine data all
  read from here. Never type clock times into the copy; use the existing templates such as `{sundayHours}`.
- **Phone** lives in `clinic.phone`. All fields must describe the same number; the build checks this.
- **Copy**: every visible sentence is under `"en"` and `"hi"`. Both must have the same keys (only
  `hero.headline` and `time` may differ). Words in `{curly braces}` are filled in automatically.
- **Registration number**: fill `clinic.registration.number` (and `authority`) and the "Regd. No." line appears
  in the footer. It stays hidden while the field is empty.
- Keys that start with `_` (`_review`, `_sources`, `_note`…) are notes for editors and never appear on the site.

### Content rules (enforced by the build)

The site must read as a factual professional announcement (NCH professional-conduct rules, Drugs & Magic
Remedies Act, ASCI). `node build.mjs` **stops with an error** if the copy (English or Hindi) contains:

- superlatives or titles: "best", "top", "No. 1", "expert", "specialist", "renowned", "सर्वश्रेष्ठ", "बेस्ट"…
- cure / outcome / safety claims: "cure", "guaranteed", "permanent", "100%", "no side effects", "रामबाण",
  "जड़ से", "गारंटी"…
- ratings, reviews, testimonials, prices, fees, discounts or offers;
- names of diseases or conditions (describe the scope in general terms instead);
- phone numbers that differ from `clinic.phone`, hard-coded clock times, or hours that contradict the copy.

The only exception is the attributed Hahnemann quotation in `quote` (Organon of Medicine, §2), which is shown as
the classical ideal the clinic follows, never as a promise. Matching uses whole words, so "stop" does not trigger
"top".

## Build

Requires Node.js 20 or newer. No `npm install` is needed.

```sh
node build.mjs
```

The build checks the content, deletes `public/`, regenerates every page and asset, then checks the output
(broken local links, missing images, iframes or forms in the HTML, third-party scripts, page weight). It prints
a short summary and exits with an error if anything is wrong. Warnings (for example "hours not yet confirmed")
do not stop the build. The output is deterministic: the only date in it is the © year.

## Preview locally

Open `public/index.html` in a browser (double-click it). All links are relative, so the English page, the Hindi
page, images and the language switch all work straight from the folder.

- Add `?now=2026-12-14T21:45` to the address to see the open/closed line at any moment (Indian time),
  e.g. `index.html?now=2026-12-13T19:00` for a Sunday evening.
- Opened from a folder, Chrome logs a harmless warning about `site.webmanifest`; it disappears once the site is
  served over https.
- The 404 page uses site-root paths, so it only looks right on the live site.

## Deploy

### GitHub Pages (current)

`.github/workflows/pages.yml` runs on every push to `main`: it runs `node build.mjs` and publishes `public/`.
If the build fails (for example a banned word was added), nothing is published and the previous version stays live.
The test address is <https://sharadhomeoclinic.github.io>.

### Cloudflare Pages (alternative)

Create a Pages project from the repository with **Build command** `node build.mjs`, **Build output directory**
`public`, and a Node version of 20 or newer.

## Going live: search engines and the custom domain

1. In `content/site.json` set `site.url` to the final address (e.g. `https://sharadhomeoclinic.in`) and
   `site.indexing` to `true`. This removes the `noindex` tag, opens `robots.txt` and points the sitemap,
   canonical links and link previews at the new address.
2. GitHub → repository **Settings → Pages → Custom domain**: enter the domain and tick **Enforce HTTPS**.
   At the domain registrar add a `CNAME` record for `www` pointing to `sharadhomeoclinic.github.io`, and for the
   bare domain the four GitHub Pages `A` records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153`).
3. Rebuild and push.

## Launch checklist

- [ ] Family confirms the clinic hours, then set `hours.confirmedByFamily` to `true`.
- [ ] Family confirms the doctor's bio and the FAQ answers (see `_review` in `site.json`).
- [ ] Add the registration number and registering board (`clinic.registration`).
- [ ] Switch on indexing and the custom domain (section above).
- [ ] Add the website address to the clinic's Google Business Profile.
- [ ] Add the site to Google Search Console and submit `sitemap.xml`.
- [ ] Check the WhatsApp and Facebook link preview (the images in `src/assets/og/`; replace them with any
      1200 × 630 JPEG if the name, phone or address ever changes).
- [ ] On a real phone: WhatsApp, Call, Directions, Save contact, Copy and Share, the map button, both languages.
- [ ] Revoke the temporary access token used to set up the repository and deployment.
