# OKTN (Oktaneia) — shoot archive & showcase

OKTN (full name **Oktaneia**) is a local-first shoot archive for photographers, wrapped in a static showcase site you can host on GitHub Pages. Upload a shoot in the **Studio**, caption every frame, shape the set into an album, publish it, and it hangs on the warm paper-editorial **Gallery** — ready to present full-screen.

**Status: early access (v0.4.1).** Live demo: <https://oktaneiastudios.github.io/OKTN-STUDIO/> — source: <https://github.com/oktaneiastudios/OKTN-STUDIO>. The brand mark is the **Stacked Poster** — ink `OK` stacked over `TN.` with a rotated acid square period — with the outlined kit in `assets/brand/` (reference sheet: `assets/brand/oktn-logo-sheet.png`). Ready-to-upload social profile pictures live in `assets/brand/social/` (1024×1024 & 400×400 PNGs in ink, paper and acid).

This repository is the **browse-only demo and showcase**: the landing page explains the app, the Gallery wall and album pages are live in your browser, and the Download band points to the GitHub repo (a packaged download is on the way). To actually archive your own shoots, clone the repo and run it locally — nothing leaves your machine.

**Early access notes:** the five sample albums stay so every layout and theme can be tried; the feedback board has **no seeded entries** — it starts empty with "No feedback yet." What you post there is saved in your browser only. To send feedback for real, open an issue on GitHub (the Feedback section links to a pre-filled issue form).

Zero build step. Zero dependencies. Plain ES modules, hand-written CSS, self-hosted fonts.

## Run it

```powershell
node server.mjs
```

Open <http://localhost:4173>. (`PORT=4200 node server.mjs` changes the port; `npm start` runs the same script.) The tiny static server is only for local preview — the app is plain files and works from any static host.

## Routes

| Route | What it is |
| --- | --- |
| `#/` | Showcase landing + Gallery wall: about hero (what OKTN is), the published album wall with category chips, search and sort (synced to `?q=`, `?cat=`, `?sort=`), Download band with GitHub card, About Me, Feedback and Change log |
| `#/?to=section` | Jump to a landing section (`gallery`, `download`, `about`, `feedback`, `changelog`) — used by the top nav, footer and album pages |
| `#/album/:id` | Album page — four layouts (Contact, Mosaic, Feature, Editorial), captions and stories, spec table, lightbox presentation, Copy link, Edit in Studio |
| `#/studio` | Studio overview — stats, monthly activity chart, category breakdown, recent albums, sample album remove / restore |
| `#/studio/albums` | Library — every album with status filter, search, category, sort, and per-row View in Gallery / Edit / Delete |
| `#/studio/new` | New shoot — drop files or a folder, EXIF autofill, frames, captions, details, layout, cover, visibility |
| `#/studio/album/:id` | Edit album — same editor, plus a direct **View in Gallery** link for published albums |
| `#/studio/settings` | Studio → Settings — site-wide Light / Dark switch, colour theme presets, reset |

## What's in the showcase

- **Landing (`#/`)** — hero "SHOOT. KEEP. SHOW." with a plain answer to "what is this?", an acid ticker, Download band ("Take OKTN home.") with the GitHub card and three run steps, About Me ("Built for the shoot after the shoot."), Feedback (starts empty; rating + note, stored in this browser), the Gallery wall, Change log (curated public release notes parsed from `CHANGELOG.txt` at runtime) and a CTA band + footer.
- **Gallery wall & album pages** — published albums only (the draft "Practice Room" sample stays in Studio). Search, category filters, sort and the URL query stay in sync. Lightbox supports keyboard, swipe, idle-hide chrome and fullscreen.
- **Studio** — dashboard, library, upload/edit editor and Settings. Seeded with 5 labelled sample albums (39 frames, 4 published + 1 draft); sample albums can be removed and restored from the dashboard.
- **Captions & stories** — every frame can carry a caption (≤140 chars, shown under the photo in Contact, Mosaic and Feature, and in the side margin on Editorial). An optional longer story (≤420 chars) is printed in the Editorial side margin on desktop and below the photo on mobile. Both fields are always editable in the editor so copy survives layout switches; one-time seed copy is filled from `src/data/seed-albums.js` (`hydrateSeedCopy`, rev-gated).
- **View in Gallery** — published albums get an eye shortcut from the dashboard recent table, the library rows, and the editor toolbar; drafts do not.

## Theme system

One Light / Dark switch applies everywhere (Gallery top bar, Studio chrome, Studio → Settings):

- **Light** is the warm paper vocabulary in both rooms: paper `#f2eee4`, ink `#0e0e0c`, acid `#efe03c`, hard offset shadows. **Dark** is monochrome: near-black paper with light ink and light accents; the Gallery ticker/sticker and Studio buttons invert accordingly.
- **Presets** swap the accent + paper family across the whole site: **Oktaneia Paper** (default), **Ember** (warm sand + vermilion), **Tide** (sea-glass + cyan), **Bloom** (orchid + lilac-pink). A Custom preset is shown as "Soon".
- Stored in `localStorage` under `oktn-theme` as `{ "mode": "light" | "dark", "preset": "paper" | "ember" | "tide" | "bloom" }`, mirrored to `<html data-theme="…" data-preset="…">`. An early-boot script in `index.html` applies the saved theme before first paint and the engine lives in `src/lib/theme.js`; changes sync across open tabs.
- Accent rule: `--acid` is the loud colour and `--on-acid` is the ink placed on it (always dark, in both modes). Text on inverse bands uses `--cta-*` / `--inverse-*`; preset tokens live in `styles/tokens.css`.

## Editing site copy + links

Everything editable sits in `src/data/site-config.js`:

| Constant | Field | Behaviour now |
| --- | --- | --- |
| `SITE` | `githubUrl` | `https://github.com/oktaneiastudios/OKTN-STUDIO` → GitHub card is a live link; "Get it on GitHub" download button and the pre-filled feedback issue link use it |
| `SITE` | `downloadUrl` | `''` → Download button falls back to `githubUrl`; set a release ZIP URL to turn it into a direct "Download the app" button with a `download` attribute |
| `SITE` | `feedbackEndpoint` | `''` → feedback stays in this browser's IndexedDB; set a Formspree / Web3Forms / own POST URL to forward it |
| `SITE` | `contactEmail` | `''` → optional mailto fallback |
| `SITE` | `githubLabel`, `githubNote` | `'github.com/oktaneiastudios/OKTN-STUDIO'`, `''` — display text used when `githubUrl` is empty |
| `ABOUT`, `DOWNLOAD`, `FEEDBACK_INTRO` | copy | Early access demo copy; edit freely |
| `SITE.version` | version | `0.4.1`; `SITE.versionName` `'Stacked poster'` — drives ticker, sticker, footer, Change log "Current build" and the fallback entry |

Version strings live in two places that must match: `SITE.version` / `SITE.versionName` in `src/data/site-config.js` and `package.json`; release notes go in `CHANGELOG.txt` (plain text, newest first — format `[x.y.z] — YYYY-MM-DD — title` then `- ` bullets; the landing Change log parses it at runtime).

**`CHANGELOG.txt` is public and curated.** It is the Change log visitors read on the landing page, so only milestones worth showing people go in it — plain, visitor-facing sentences on what changed and why it matters (logo, profile pictures, Light/Dark + presets, layouts, publishing). Leave out file names, token or identifier names, code formatting, QA/contrast fixes and "version bump only" housekeeping; bullets are escaped as plain text, so Markdown backticks would show literally. Internal engineering notes go in `DEVLOG.md`, which is listed in `.gitignore` — keep it local and never commit or deploy it. Before pushing, read `CHANGELOG.txt` top to bottom as if you were a visitor.

## Deploy to GitHub Pages

The repo is already a static site — no build command, no base path config, only relative URLs and hash routes. Target for this early access build: **<https://github.com/oktaneiastudios/OKTN-STUDIO>** served at **<https://oktaneiastudios.github.io/OKTN-STUDIO/>**.

1. Create the public repository `oktaneiastudios/OKTN-STUDIO` on GitHub (no README, no .gitignore — this folder brings its own files).
2. Push the contents of this folder to `main`:
   ```powershell
   git init -b main
   git add -A
   git commit -m "OKTN early access web demo (v0.4.1)"
   git remote add origin https://github.com/oktaneiastudios/OKTN-STUDIO.git
   git push -u origin main
   ```
3. In the repo: **Settings → Pages → Build and deployment → Deploy from a branch**, pick `main` and `/ (root)`.
4. Open <https://oktaneiastudios.github.io/OKTN-STUDIO/>. `.nojekyll` is included so GitHub serves the files as-is. `index.html`, `CHANGELOG.txt`, `assets/og-cover.png` and everything under `src/`, `styles/`, `assets/` must be deployed together — `CHANGELOG.txt` is fetched at runtime for the Change log section.
5. When the first packaged release is ready, upload a ZIP under GitHub Releases and paste its URL into `SITE.downloadUrl`; later fill `SITE.feedbackEndpoint` / `contactEmail` if wanted. `githubUrl` is already live.
6. If you rename the repo or move to a custom domain, update `SITE.githubUrl`, `SITE.githubLabel` and the canonical / `og:url` / `og:image` / `twitter:image` URLs in `index.html`.

`server.mjs` is only a convenience preview server; GitHub Pages serves the same files with its own MIME types. The app works over HTTPS and from a subpath. Social previews read `assets/og-cover.png` (1200×630, rendered around the Stacked Poster logo on paper/acid). Preview a deploy locally with `node server.mjs` and open <http://localhost:4173/#/?to=feedback> to check the landing sections.

### Early access extras

- **`LICENSE`** — MIT (© 2026 OKTN / Oktaneia). Update the copyright holder if you use a company entity.
- **Logo kit** — `assets/brand/`: `oktn-stacked.svg` (primary: ink letters, acid period with 1.5px ink stroke, transparent ground), `oktn-stacked-reversed.svg` (paper letters + ink-stroked acid period for dark grounds), `oktn-mark.svg` (ink tile mark), `oktn-logo-sheet.png` (1200×800 reference sheet). Every letter is an Archivo Black outline (OFL), so the SVGs need no webfont and never reflow. `assets/favicon.svg` and `assets/apple-touch-icon.png` use the tile mark; the Gallery top bar and Studio sidebar show it at 34px (30px on phones). If you edit the logo, export the two stacked SVGs with the pad built in (viewBox `0 0 1836 1660`, 80-unit margin) and keep the period rotated −4°.
- **Social profile pictures** — `assets/brand/social/`: full-bleed 1024×1024 PNG masters in three grounds — `oktn-profile-ink-1024.png` (primary: ink ground, paper letters, acid period), `oktn-profile-paper-1024.png` (paper ground, ink letters, acid period) and `oktn-profile-acid-1024.png` (acid ground, ink letters, paper-filled period) — plus matching 400×400 quick-upload copies (`oktn-profile-ink-400.png`, `-paper-400.png`, `-acid-400.png`). SVG masters (`oktn-profile-ink.svg`, `-paper.svg`, `-acid.svg`) and `oktn-profile-preview.png` (1200×800 sheet showing square, rounded and circle crops from 96px down to 20px) are in the same folder. Upload the 1024 PNG to Instagram, TikTok, YouTube, GitHub, Discord or Facebook, or the 400 to X / LinkedIn; every file is 1:1 with no baked-in rounded corners and the lockup is centred so its farthest point clears the inscribed circle crop by 44px at 1024px (24px legs and the period stay readable at 24px).
- **Feedback** — no seeded quotes: the board shows "No feedback yet." and an empty summary until someone posts. Each entry stays in that browser's IndexedDB and can be removed by its author. The GitHub issue link is generated from `SITE.githubUrl` (delete the helper `repoIssuesUrl` in `src/views/gallery.js` if you'd rather not collect feedback via issues).
- **Samples** — five sample albums (39 frames; 4 published + 1 draft) stay on to demo layouts, captions/stories and theming; they are marked as samples in Studio and can be removed/restored from the dashboard.

## Data & storage (local-first)

- IndexedDB database **`oktn-db`** (stores: `albums`, `frames`, `meta`). A pre-rebrand `proof-db` archive is imported once on upgrade (`meta.migratedFromProof`); the legacy database is left untouched. `meta.seedCopy` (rev 2) fills seed captions/stories once and never overwrites your copy.
- Uploads are resized in-browser before storage; EXIF fills date and gear where present. Sample albums carry `seed: true`.
- Feedback written in this demo is kept in `meta` in the same browser (no seeded entries and no sample feedback array). Demo mode does not send anything to a server; set `SITE.feedbackEndpoint` to POST there as well.
- Seed albums and journals are labelled demo content; sample photographs come from [Lorem Picsum](https://picsum.photos) (Unsplash originals), stored locally in `assets/seed/` so the app works offline.

## Project map

```
index.html             single page shell + theme boot script + social/link preview meta
.nojekyll              tells GitHub Pages to serve files as-is
LICENSE                MIT
server.mjs             tiny zero-dependency static preview server
styles/
  tokens.css           colours, type, motion, theme + preset token sets
  base.css             reset, focus, selection, toast, reduced motion
  gallery.css          Gallery wall, album layouts, editorial margin, lightbox
  showcase.css         landing showcase sections, theme switch, feedback, change log
  studio.css           Studio chrome, dashboard, library, editor, Settings, phone rules
src/
  main.js              hash router, room switch, view transitions, dirty guard
  data/
    site-config.js     editable copy + link placeholders
    seed-albums.js     generated sample albums (see assets/seed/)
  lib/
    theme.js           theme engine (light/dark + presets, storage, cross-tab sync)
    changelog.js       CHANGELOG.txt parser
    store.js           IndexedDB archive, seed copy, feedback, legacy migration
    util.js, exif.js, image.js, rows.js, ui.js
  views/
    gallery.js         showcase landing, public chrome, feedback, wall, footer
    album.js           album page, layouts, lightbox
    studio-chrome.js   Studio sidebar + top bar + drawer
    studio.js          dashboard + library
    editor.js          new shoot / edit album + live preview
    settings.js        Studio → Settings
assets/
  brand/               OKTN logo kit: stacked poster (ink + reversed), tile mark, logo sheet
  brand/social/        social profile pictures: 1024² & 400² PNGs (ink / paper / acid), SVG masters, preview sheet
  seed/                78 sample photographs (800 / 1600 px)
  fonts/               Archivo Black, Archivo variable, DM Mono
  og-cover.png         1200×630 link-preview card (Stacked Poster logo + sample photo)
  favicon.svg          tile mark (OKTN, acid period)
  apple-touch-icon.png 180×180 tile mark for iOS home screens
Ideas/                 original moodboard references (kept untouched)
CHANGELOG.txt          curated public release notes (parsed by the landing page)
DEVLOG.md (local only) internal engineering notes — gitignored, never published
DESIGN.md              design system: tokens, typography, rules
PRODUCT.md             product truth
README.md
.impeccable/           surface brief + design sidecar
```

## Sample photo credits

Sample photographs are from [Lorem Picsum](https://picsum.photos) (Unsplash originals), stored locally in `assets/seed/` so the app works offline. The seed albums, their journal copy and stories are demo content, not real client work. Feedback is not seeded — the board starts empty.
