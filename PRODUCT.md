# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: zero-dependency static website (semantic HTML, modern CSS, the holding page's inline theme boot + Light/Dark switch; the planned rebuild uses native ES modules) served by a tiny Node static server and hosted as-is on GitHub Pages. This repository is **web-only**. The working shoot-archive app lives in its own repository, `oktaneiastudios/OKTN-GALLERY`.

## Users

Photographers and videographers who shoot for clients and for themselves — they come home from a shoot with a card full of frames and want a beautiful place to archive the selects and present the work, without fighting an editor, a delivery platform or an endless camera roll. Visitors to the website arrive to see what OKTN is, what OKTN Studio does in plain words, the founder's own photographs, and where to download the app. Early-access testers return to see the rebuild notice and find the saved last build.

## Product Purpose

**OKTN STUDIO** (`oktaneiastudios/OKTN-STUDIO`) is the **public website** for **OKTN** (full name **Oktaneia**), a local-first shoot archive app with two rooms, one theme: a precise **Studio** where a shoot is uploaded, captioned and shaped into an album, and a warm paper-editorial **Gallery** where published albums hang like a photography magazine. The website presents OKTN and routes people to the app. It is web-only: it holds the brand kit, the curated public `CHANGELOG.txt` and the design documentation, and it does not host the working Studio, uploads, sample albums or a demo.

**Current status: under major change.** The public URL (<https://oktaneiastudios.github.io/OKTN-STUDIO/>) serves a **holding page** that says OKTN is under major change, thanks early access testers for their feedback, and links to the app's repository and the **last public build v0.4.1** (`github.com/oktaneiastudios/OKTN-GALLERY/releases/tag/v0.4.1`). The v0.4.1 app — Studio, Gallery wall, album pages, lightbox, sample albums — has moved to its own repository, `oktaneiastudios/OKTN-GALLERY`, so the website can stay web-only and showcase whatever OKTN ships next.

**Planned major rebuild (not yet built):** the holding page is replaced by a one-page showcase landing in OKTN style plus a separate `download.html`. The landing carries a session-once intro, a poster hero whose OKTN letters react to the pointer, a plain-words "What is OKTN Studio" section with scroll-lit copy, a pinned horizontal showcase of the founder's own photographs, a founder portrait band, a download band and a footer with a velocity-stretching OKTN wordmark. The separate download page holds the Download button (pointing to the app repository until a packaged app ZIP is published), requirements, run steps and a short FAQ. Visitors download the app to use it; the website only showcases the founder's own photos.

Success means the website feels like the OKTN world at first glance, explains OKTN Studio in a few plain sentences, shows real work, and sends every ready visitor through the Download button to the separate download page.

## Positioning

The poster for the product, not the product itself. OKTN GALLERY is the personal shoot journal that turns a card dump into a curated album in one sitting; the website is its printed showcase — one page, one voice, no editor, no uploads, no demo albums.

## Operating Context

- **Visiting the public site (static, GitHub Pages, under major change):** any device; the root shows the holding notice — status top bar (tile mark, "Changes underway", saved Light / Dark switch), acid ticker, "Under Major Change." hero with a "Work in progress" burst, "What this means" copy with the GitHub button and the "Last public app build — v0.4.1" release link, a dark "Being rebuilt now." band with three steps (Demo closed, Feedback in hand, Back soon, last public build v0.4.1), an "Old link" strip for parked deep links, and the footer. The GitHub repo (`https://github.com/oktaneiastudios/OKTN-STUDIO`), the app's repository (`https://github.com/oktaneiastudios/OKTN-GALLERY`) and its `releases/tag/v0.4.1` release are live, so every link resolves.
- **Using the app:** a separate product in `oktaneiastudios/OKTN-GALLERY` with its own README, docs and releases. It runs locally with Node.js (`node server.mjs`), and the archive lives in the browser's IndexedDB.
- **Editing the website locally:** `node server.mjs` in this repo serves the site on port 4173; GitHub Pages serves the same static files from `main`.
- **On a phone:** the holding page and the future landing / download page read top to bottom; the planned horizontal showcase falls back to native swipe scrolling.

## Capabilities and Constraints

**Public holding page (live now):** standalone `index.html` + `styles/holding.css` on top of `tokens.css` and `base.css` — no app modules load. It keeps the Stacked Poster tile mark, acid ticker, poster-scale Archivo Black headline "Under Major Change." with an acid square period, the "Work in progress" burst, inverse "Being rebuilt now." band, footer, and follows the saved `oktn-theme` (mode + preset) with a Light / Dark switch; parked deep links (`#/studio`, `#/album/…`) reveal an "Old link" notice pointing to the app's repository.

**Planned rebuild (showcase website):**

- **One-page landing (`index.html`):** session-once intro; top bar with section links, Light / Dark switch and Download CTA; pointer-reactive OKTN poster hero with plain-words subcopy; velocity-reactive acid ticker; "What is OKTN Studio" inverse band with scroll-lit copy and three short numbered cards (Studio, Gallery, Local-first); pinned horizontal showcase of the founder's photos (native swipe on phones and under reduced motion); founder band (portrait + "OKTN founder" + short note, heavy grainy high-contrast treatment); download band; footer with the giant OKTN wordmark stretching with scroll velocity.
- **Separate download page (`download.html`):** its own URL, title and preview card; version, what's inside, requirements (Node.js 18+), three run steps, local-first privacy note, a short FAQ and the main Download button. Until a packaged app ZIP is published the button points at the OKTN GALLERY repository; once a release asset exists it becomes a direct download.
- **No on-site app:** no Studio, no uploads, no lightbox, no sample albums, no feedback form, no wall of demo work. Showcase photos are the founder's own; stock placeholders are for local preview only and never ship as real work.
- **Motion rules:** zero dependencies (vanilla ES modules, IntersectionObserver, rAF, WAAPI, CSS); one easing (`cubic-bezier(.2,.7,.1,1)`); animate transform / opacity / clip-path only; each effect has a static `prefers-reduced-motion` version; nothing moves when JavaScript is off.
- **Constraints:** static site only — no backend, no accounts, no analytics, no payments, no client delivery; GitHub Pages hosting as-is; self-hosted fonts; public `CHANGELOG.txt` curated and visitor-facing only; internal notes stay in the gitignored, local-only `DEVLOG.md`.

## Brand Commitments

Final name **OKTN**, full form **Oktaneia** — a shoot archive that hangs like a magazine. Voice: terse, warm, photographic — labels in small mono capitals, sentences that sound like a photographer talking. Brand mark: the **Stacked Poster** logo — "OK" stacked over "TN." in Archivo Black outlines with an acid-yellow square period tilted −4°, shipped as SVGs in `assets/brand/` alongside an ink tile mark for favicon / app icon / top bar, and full-bleed 1024² / 400² social profile pictures in ink, paper and acid (`assets/brand/social/`). Visual direction evolved from the user's Ideas moodboard into one themable system: Gallery = warm paper, ink and acid-yellow neo-brutalist editorial; Studio = the same paper language in Light, monochrome dark charcoal in Dark, with em/acid used only for action and state. Hero line "SHOOT. KEEP. SHOW."; display type Archivo Black, UI Archivo, labels DM Mono.

## Evidence on Hand

- `Ideas/` — six reference screenshots (two admin dashboards, two neo-brutalist shop, two brutalist editorial catalog), kept untouched as moodboard evidence.
- `assets/fonts/` — self-hosted Archivo Black, Archivo (variable) and DM Mono (OFL).
- `assets/brand/` — the OKTN **Stacked Poster** logo kit: `oktn-stacked.svg` (outlined Archivo Black "OK" over "TN." with an acid square period tilted −4°), `oktn-stacked-reversed.svg` (paper letters for ink grounds), `oktn-mark.svg` (ink tile mark used in the holding top bar, Gallery top bar, Studio sidebar and favicon), `oktn-logo-sheet.png` (1200×800 reference sheet); `assets/apple-touch-icon.png` is the 180×180 tile mark and `assets/favicon.svg` the vector one.
- `assets/brand/social/` — social profile pictures: full-bleed 1024×1024 and 400×400 PNGs in ink (primary), paper and acid, SVG masters, and `oktn-profile-preview.png` (1200×800 sheet of square, rounded and circle crops from 96px to 20px).
- `assets/og-under-change.png` — 1200×630 link-preview card for the live holding page (Stacked Poster logo, "Under major change.", "Being rebuilt. Reopening soon." notice card and burst with the Work in progress stamp on paper/acid).
- `v0.4.1` tag + GitHub Release in this repo — snapshot of the last website build before the pause (including the app shell once served here; history backup notes live in the local `_backups` folder outside the repo). The working app's own `v0.4.1` release (`OKTN-GALLERY-v0.4.1.zip`) lives in `oktaneiastudios/OKTN-GALLERY`.
- `CHANGELOG.txt` — plain-text, **curated** release history: four visitor-facing milestones (currently at `[0.4.1]` The Stacked Poster, `[0.3.0]` Early access, `[0.2.0]` The Oktaneia showcase, `[0.1.0]` First PROOF build) under a top status notice. Internal engineering notes live in the gitignored, local-only `DEVLOG.md`, never in the public log.
- App-side evidence (sample albums, sample photographs, app source, `oktn-db` storage notes) lives in `oktaneiastudios/OKTN-GALLERY`.

## Product Principles

- The website sells the app; it never pretends to be it. No demo, no uploads, no sample albums — every path to using OKTN goes through Download.
- Photos are the hero: the showcase is the founder's own frames, captioned plainly; stock placeholders never ship as real work.
- Motion with a job: one easing, one accent, each effect earns its place on a scene, transform / opacity / clip-path only, and a static version for reduced motion.
- Show, don't claim: every control changes something real, every link resolves, and the copy says what OKTN Studio is in plain words.
- Local-first honesty: the site sets no cookies and has no analytics, storing only the theme choice; the app keeps archives in the browser. When work pauses, say so plainly — the holding page names the pause, credits the feedback and points to the saved last build.

## Accessibility & Inclusion

Keyboard-operable controls (nav, intro skip, showcase controls, theme switch, download buttons), visible focus rings, semantic landmarks and labels, reduced-motion honoured for every animation (intro skipped, marquee static, showcase natively scrollable), touch targets kept usable on phones, and text/background contrast held to WCAG AA in Light, Dark and every preset — including text placed on accent fills (`--on-acid` / `--on-em` are always dark ink).
