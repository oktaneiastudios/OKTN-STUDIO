# OKTN STUDIO — the OKTN (Oktaneia) website

The public, **web-only** website for **OKTN** (full name **Oktaneia**) — a local-first shoot archive app for photographers. This repository holds the showcase site, the brand kit, the public change log and the docs. It does not hold the working app.

- **Live site:** <https://oktaneiastudios.github.io/OKTN-STUDIO/> — currently an **"under major change" holding page** while the site is rebuilt.
- **The app:** [oktaneiastudios/OKTN-GALLERY](https://github.com/oktaneiastudios/OKTN-GALLERY) — separate repository with the Studio + Gallery source, sample albums, release downloads and its own `v0.4.1` tag/release (`OKTN-GALLERY-v0.4.1.zip`).
- **Last app build:** v0.4.1 "Stacked poster" (27 Dec 2026), shipped from OKTN GALLERY: <https://github.com/oktaneiastudios/OKTN-GALLERY/releases/tag/v0.4.1>.

Two repositories, one voice: **OKTN STUDIO** = the poster (website, brand kit, change log, docs); **OKTN GALLERY** = the rooms (the working app and its releases). Zero build step, zero dependencies: plain static files, hand-written CSS and (in the rebuild) native ES modules, previewed with `node server.mjs` on port 4173 and hosted as-is on GitHub Pages.

## Current status: under major change

The live `index.html` is a standalone **holding page** loading only `styles/tokens.css`, `styles/base.css` and `styles/holding.css` — no app modules.

- Status top bar: OKTN tile mark, "Changes underway" pill, "Oktaneia · Shoot archive", saved-theme Light/Dark switch.
- Acid ticker, then the "UNDER MAJOR CHANGE." hero with the acid square period and the "Work in progress" burst.
- "What this means" copy, GitHub button and the "Last public app build — v0.4.1" link to the OKTN GALLERY release.
- Inverse "Being rebuilt now." band (Demo closed / Feedback in hand / Back soon).
- An "Old link" strip for parked deep links (`#/studio`, `#/album/…`) explaining that the Studio app moved to OKTN GALLERY.
- Footer and a `<noscript>` fallback.

The holding page honours the saved `oktn-theme` (mode + preset) with its own Light/Dark switch. No feedback form, no uploads, no sample albums and no app code remain in this repository.

## What lives where

| In this repo (OKTN STUDIO — web only) | In OKTN GALLERY (the app repo) |
| --- | --- |
| `index.html` holding page, `styles/holding.css` | `src/` (router, store, Studio, Gallery, album, editor, settings) |
| `styles/tokens.css`, `styles/base.css` | `styles/gallery.css`, `showcase.css`, `studio.css` |
| `assets/fonts/`, `assets/brand/` (logo kit + social PNGs), favicon + app icon, `assets/og-under-change.png` | `assets/seed/` (78 sample photographs), a copy of fonts and the two stacked logo marks |
| `CHANGELOG.txt`, `Ideas/`, docs, `.impeccable/` | Tag + Release `v0.4.1` with `OKTN-GALLERY-v0.4.1.zip` (+ fonts, marks, README) |

Moved out of this working tree on 2026-12-28: `src/`, `styles/gallery.css`, `styles/showcase.css`, `styles/studio.css`, `assets/seed/` (all preserved in this repo's `v0.4.1` tag and in OKTN GALLERY).

## The rebuild (planned — not built yet)

Per the locked roadmap, the website becomes a one-page showcase landing plus a separate download page, in OKTN's paper / ink / acid language, zero dependencies:

1. **`index.html` (landing)** — session-once intro (ink stage, counter tied to real font loading, mark lands in the nav, curtain lifts, stagger-in; skippable, reduced-motion safe); hero whose big OKTN poster letters react to mouse hover; velocity-reactive acid ticker; plain-words "What is OKTN Studio" section with scroll-lit copy and three short numbered cards; **pinned horizontal showcase rail** driven by scroll (native swipe on phones) using the founder's own photographs; **OKTN founder** section with a heavy-grain, high-contrast portrait; download band; giant footer wordmark reacting to scroll velocity.
2. **`download.html`** — separate download page (own title / URL / preview card): what's inside, requirements, run steps, big Download button. Until a packaged app ZIP is published the button points at the OKTN GALLERY repository ("hook later"); afterwards it swaps to the release asset without a redesign.
3. **No demo on the web** — no public Studio entry, no upload test area, no sample album wall, no feedback form. The showcase shows only the founder's own photos; during local development, clearly marked stock placeholders at final aspect ratios stand in until the founder's Drive link arrives and they never ship.

Still open before building: hero reaction prototype pick (Archivo Black geometry vs variable Archivo axes under the pointer), founder portrait treatment once the real photo lands, the real showcase photos, and the rebuild's version number.

## Run it

```powershell
node server.mjs
```

Open <http://localhost:4173> to preview the holding page (`PORT=4200 node server.mjs` changes the port; `npm start` runs the same script). The tiny static server is only for local preview — the site is plain files and works from any static host.

## Routes

| Route | What it serves |
| --- | --- |
| `/` (`index.html`) | The holding page: status bar, ticker, "Under Major Change." hero, "What this means", "Being rebuilt now." band, old-link strip, footer |
| `/#/studio`, `/#/album/…` (any non-empty hash) | The same holding page with the "Old link" strip revealed, pointing to OKTN GALLERY |
| `download.html` | Planned separate download page (rebuild — not built yet; returns 404 until it ships) |

## Theme system

- **Light** is warm paper (`#f2eee4`), ink `#0e0e0c`, acid `#efe03c`, hard offset shadows, 2px corners. **Dark** is monochrome: near-black paper, light ink, light accents.
- **Presets** (shared with the app): **Oktaneia Paper** (default), **Ember** (warm sand + vermilion), **Tide** (sea-glass + cyan), **Bloom** (orchid + lilac-pink). Custom is "Soon".
- Stored in `localStorage` under `oktn-theme` as `{ "mode": "light" | "dark", "preset": "paper" | "ember" | "tide" | "bloom" }`, mirrored to `<html data-theme="…" data-preset="…">`. The inline boot script in `index.html` applies the saved mode + preset before first paint; the holding page's own switch toggles Light/Dark and keeps the saved preset.
- Accent rule: `--acid` is the loud colour and `--on-acid` is the ink placed on it (always dark, in both modes). Text on inverse bands uses `--cta-*` / `--inverse-*`; preset tokens live in `styles/tokens.css`.

## Brand kit

- **Stacked Poster logo** — outlined Archivo Black `OK` stacked over `TN.` with an acid square period tilted −4°: `assets/brand/oktn-stacked.svg` (ink letters) and `assets/brand/oktn-stacked-reversed.svg` (paper letters); reference sheet `assets/brand/oktn-logo-sheet.png`. Every letter is an Archivo Black outline (OFL), so the SVGs need no webfont and never reflow. If you edit the logo, export the two stacked SVGs with the pad built in (viewBox `0 0 1836 1660`, 80-unit margin) and keep the period rotated −4°.
- **Tile mark** — `assets/brand/oktn-mark.svg` (34px holding top bar, 30px on phones, Gallery top bar, Studio sidebar), `assets/favicon.svg`, `assets/apple-touch-icon.png` (180×180).
- **Social profile pictures** — `assets/brand/social/`: full-bleed 1024×1024 PNG masters in three grounds — `oktn-profile-ink-1024.png` (primary: ink ground, paper letters, acid period), `oktn-profile-paper-1024.png` and `oktn-profile-acid-1024.png` — matching 400×400 quick-upload copies (`-400`), SVG masters (`oktn-profile-ink.svg`, `-paper.svg`, `-acid.svg`) and `oktn-profile-preview.png` (sheet of square, rounded and circle crops from 96px down to 20px). Upload the 1024 to Instagram, TikTok, YouTube, GitHub, Discord or Facebook, or the 400 to X / LinkedIn; every file is 1:1 with no baked-in rounded corners.
- **Link preview** — `assets/og-under-change.png` (1200×630), rendered from the real Archivo Black / Archivo / DM Mono webfonts.

## Editing the holding page

While the holding page is live, its copy lives inline in `index.html` (hero, "What this means", band steps, footer, release link to `https://github.com/oktaneiastudios/OKTN-GALLERY/releases/tag/v0.4.1`, GitHub links) and its styles in `styles/holding.css`. The app's editable copy (`src/data/site-config.js`) now lives in OKTN GALLERY.

**`CHANGELOG.txt` is public and curated.** Only milestones worth showing visitors go in it — plain sentences on what changed and why it matters. The top block is a dated status notice (currently "Status — 2026-12-28 — Under major change", pointing to the OKTN GALLERY v0.4.1 release); the parser ignores it. Leave out file names, token or identifier names, code formatting, QA/contrast fixes and "version bump only" housekeeping. Internal engineering notes go in `DEVLOG.md`, which is listed in `.gitignore` — keep it local and never commit or deploy it.

Version in `package.json` stays `0.4.1` for the holding page (a pause is not a release); bump it with the rebuild.

## Deploy to GitHub Pages

Pages serves `main` from the repository root, no build command, only relative URLs. `.nojekyll` is included so GitHub serves the files as-is.

```powershell
git add -A
git commit -m "…"
git push origin main
```

Check the build with `gh api repos/oktaneiastudios/OKTN-STUDIO/pages/builds/latest --jq .status`. The holding page needs `index.html`, `styles/tokens.css`, `styles/base.css`, `styles/holding.css`, `assets/fonts/`, `assets/brand/oktn-mark.svg`, `assets/favicon.svg`, `assets/apple-touch-icon.png` and `assets/og-under-change.png`; it loads no app modules. Live, `app.html`, `src/`, `assets/og-cover.png` and `DEVLOG.md` correctly return 404.

If you rename the repo or move to a custom domain, update the canonical / `og:url` / `og:image` / `twitter:image` URLs in `index.html` plus the footer GitHub link. Preview a deploy locally with `node server.mjs`; open <http://localhost:4173/#/studio> (or any old `#/album/…` link) to see the "Old link" strip.

## Backup & rollback

- **Before the pause** (2026-12-27): annotated tag `v0.4.1` on `a2cd850` (pushed to origin), GitHub Release "v0.4.1 - The Stacked Poster (backup before major changes)" and local `E:\Arcode\AppBuild\_backups\` (`OKTN-v0.4.1-workspace-2026-12-27.zip`, `OKTN-v0.4.1-history-2026-12-27.bundle`, `DEVLOG-v0.4.1-2026-12-27.md`, `release-notes-v0.4.1.md`, `parked-app-index-v0.4.1.html`).
- **After the repo split** (2026-12-28): the working app lives in [OKTN GALLERY](https://github.com/oktaneiastudios/OKTN-GALLERY) with its own tag + Release `v0.4.1` (`OKTN-GALLERY-v0.4.1.zip`). This website repo's `v0.4.1` tag still holds the complete pre-split tree (site + app) as a safety net, and its `v0.4.1` GitHub Release is the last pre-split website snapshot.

To inspect or preview the pre-split v0.4.1 site/app from this repo without touching `main`:

```powershell
git worktree add ..\OKTN-STUDIO-v0.4.1 v0.4.1      # clean pre-split v0.4.1 checkout next to this repo
# or copy single files out of the tag, e.g. the old app shell:
git show v0.4.1:index.html > ..\_backups\parked-app-index-v0.4.1.html
```

The holding page itself is on `main` (`5519a55` introduced it; the split commit followed). Backup copies are outside git so they survive rebases and force-pushes.

## Docs & sidecar

- `CHANGELOG.txt` — public, visitor-facing milestones plus the dated status notice at the top.
- `DEVLOG.md` — local-only engineering notes (gitignored, never deployed).
- `DESIGN.md` — the design system: tokens, typography, rules, and the holding-page components (plus the inherited app-side vocabulary kept for the rebuild).
- `PRODUCT.md` — product truth, users, status and the two-repository split.
- `.impeccable/surfaces/gallery.md` — surface brief; `.impeccable/design.json` — design sidecar whose `narrative` mirrors `DESIGN.md` (north star, overview, key characteristics, named rules, do's and don'ts).

Whenever `DESIGN.md` changes, rebuild the sidecar narrative verbatim from those `DESIGN.md` sections, then run:

```powershell
& 'E:\Arcode\AppBuild\.opencode\skills\impeccable\scripts\impeccable.cmd' design-sidecar stamp --target .
& 'E:\Arcode\AppBuild\.opencode\skills\impeccable\scripts\impeccable.cmd' detect --json    # must print []
```

The recorded digest must equal the SHA-256 of the LF-normalized `DESIGN.md`.

## Project map

```
index.html             live holding page: "under major change" notice, theme boot, Light/Dark switch, old-link strip, OG meta
.nojekyll              tells GitHub Pages to serve files as-is
LICENSE                MIT
server.mjs             tiny zero-dependency static preview server (node server.mjs, port 4173)
package.json           name + version (0.4.1 while the holding page is live)
styles/
  tokens.css           colours, type, motion, theme + preset token sets
  base.css             reset, focus, selection, skip link, toast, reduced motion, grain
  holding.css          holding page only (top bar, ticker, hero + burst, band, old-link strip, footer)
assets/
  brand/               Stacked Poster logo kit: stacked (ink + reversed), tile mark, logo sheet
  brand/social/        social profile pictures: 1024² & 400² PNGs (ink / paper / acid), SVG masters, preview sheet
  fonts/               Archivo Black, Archivo variable, DM Mono (self-hosted)
  og-under-change.png  1200×630 holding-page link-preview card (Stacked Poster logo + "Being rebuilt. Reopening soon." notice)
  favicon.svg          tile mark (OKTN, acid period)
  apple-touch-icon.png 180×180 tile mark for iOS home screens
Ideas/                 original moodboard references (kept untouched)
CHANGELOG.txt          curated public release notes + status notice
DEVLOG.md (local only) internal engineering notes — gitignored, never published
DESIGN.md              design system: tokens, typography, rules
PRODUCT.md             product truth
README.md
.impeccable/           surface brief + design sidecar
```

Planned in the rebuild (not in the tree yet): `download.html`, `styles/site.css`, `site/motion.js` (shared motion engine).

Not in this repository anymore: `src/` (app modules), `styles/gallery.css`, `styles/showcase.css`, `styles/studio.css`, `assets/seed/` (sample photographs) — see [OKTN GALLERY](https://github.com/oktaneiastudios/OKTN-GALLERY).

## License

MIT — see `LICENSE` (© 2026 OKTN / Oktaneia). Brand kit and social exports are part of the OKTN identity; do not reuse them for other projects. Sample photographs (Lorem Picsum / Unsplash originals) live in OKTN GALLERY as labelled demo content.
