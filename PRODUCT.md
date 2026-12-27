# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: zero-dependency static web app (semantic HTML, modern CSS, native ES modules) served by a tiny Node static server — chosen for soft-launch speed, offline-capable local data, zero install, and GitHub Pages hosting as-is.

## Users

Photographers and videographers who shoot for clients and for themselves. They come home from a shoot with a card full of frames, want a beautiful place to archive the selects and present the work — to themselves, to a client across the table, or as a quiet portfolio link — without fighting an editor, a delivery platform, or an endless camera roll. Visitors to the showcase site arrive to see what OKTN is, browse the demo albums, give feedback, and find out how to run the app locally.

## Product Purpose

**OKTN** (full name **Oktaneia**) is a local-first shoot archive with two rooms, one theme: a precise **Studio** where a shoot is uploaded, captioned and shaped into an album, and a warm paper-editorial **Gallery** where published albums hang like a photography magazine. The public **showcase landing** wraps both: it explains what the app is, shows a download band with the GitHub repo card, an About Me note, a Feedback area, the live album wall and a curated Change log parsed from `CHANGELOG.txt` (public milestones only). The site is browse-only — visitors clone the public repo (`github.com/oktaneiastudios/OKTN-STUDIO`) to run the app and keep their own archive; packaged downloads are on the way.

**Current status: under major change.** The public URL (<https://oktaneiastudios.github.io/OKTN-STUDIO/>) serves a **holding page** that says OKTN is under major change, thanks early access testers for their feedback, and links to GitHub and the **last public build v0.4.1** (tag + GitHub Release). The early access demo (Studio, Gallery wall, album pages, lightbox, Feedback form, Change log) is paused and not reachable from the public site while the rebuild is underway. The last public build was early access v0.4.1 "Stacked poster".

Success means uploading a shoot takes a minute, the finished album feels worth showing, and the showcase looks alive the moment an album is published.

## Positioning

Not an editor and not a client-delivery platform — a personal shoot journal that turns a card dump into a curated album in one sitting, with a static showcase site in front of it. Studio and Gallery are two rooms of the same product, sharing one vocabulary of frames, categories, dates, layouts and themes.

## Operating Context

- **Running the app (local):** at a desk right after a shoot, dropping a folder straight into Studio; albums, frames and feedback live in this browser (IndexedDB `oktn-db`, legacy `proof-db` imported once); five labelled sample albums (39 frames, 4 published + 1 draft) are seeded so both rooms are populated on first run.
- **Visiting the public site (static, GitHub Pages, under major change):** any device; the root shows the holding notice — status top bar (tile mark, "Changes underway", saved Light / Dark switch), acid ticker, "Under major change." hero with a "Work in progress" burst, "What this means" copy with the GitHub button and the "Last public build — v0.4.1" release link, a dark "Being rebuilt now." band with three steps (Demo closed, Feedback in hand, Back soon, last public build v0.4.1), an "Old link" strip for parked deep links, and the footer. The GitHub repo (`https://github.com/oktaneiastudios/OKTN-STUDIO`) and the `releases/tag/v0.4.1` release are live, so every link resolves.
- **Early access demo (paused, v0.4.1):** the full showcase, Studio, album wall, lightbox, Light / Dark + presets and feedback form described below belong to the parked app. Sample albums stay (labelled) so every layout and theme can be tried; the feedback board starts empty with "No feedback yet." — nothing is seeded. Ratings and notes stayed in the tester's browser; real reports went through a pre-filled GitHub issue. Restoring the app shell from tag `v0.4.1` (see README "Backup & rollback") brings it back locally.
- **On a phone afterwards:** browsing the showcase, presenting an album full-screen to a client, and Studio's drawer-based navigation and stacked editor still work down to 390 px.

## Capabilities and Constraints

**Public holding page (live now):** standalone `index.html` + `styles/holding.css` on top of the design tokens — no app modules load. It keeps the Stacked Poster tile mark, acid ticker, poster-scale Archivo Black headline "Under major change." with an acid square period, the "Work in progress" burst, inverse "Being rebuilt now." band, footer, and follows the saved `oktn-theme` (mode + preset) with a Light / Dark switch; parked deep links (`#/studio`, `#/album/…`) reveal an "Old link" notice.

**Parked early access app (v0.4.1, paused):**

- **Showcase landing (`#/`):** lead hero about what OKTN is ("Shoot. Keep. Show."), acid ticker, Download band with GitHub card and three run steps (repo live; "Get it on GitHub" until a release ZIP URL is set), About Me with three points, Feedback (board starts empty; rating + note + list, stored in-browser unless `feedbackEndpoint` is set, with a pre-filled GitHub issue link for real reports), the published album wall, Change log (curated public milestones parsed at runtime from `CHANGELOG.txt`), CTA band and footer. Sections are reachable from the top bar and via `#/?to=section`.
- **Theming:** one Light / Dark switch site-wide (Gallery top bar, Studio chrome, Studio → Settings) plus colour presets in **Studio → Settings** — Oktaneia Paper (default), Ember, Tide, Bloom — with a Custom preset marked "Soon". Light is the warm Gallery paper look in both rooms; Dark is monochrome. Stored under `oktn-theme`, applied before first paint; switches apply to the whole site and sync across tabs.
- **Studio dashboard:** real counts (albums, frames, published, drafts), shoot-activity bar chart driven by album shoot dates, category breakdown, recent albums with View in Gallery / Edit / Delete, sample-album restore/remove.
- **Studio albums (library):** searchable, filterable, sortable library of every album with status, category, frame counts and per-row View in Gallery (published only), Edit and Delete; columns fold progressively on narrower screens and become a fixed three-column phone layout.
- **New shoot / Edit album:** multi-file upload (drag and drop, files, folder), preview grid, cover choice, EXIF autofill for date and gear, title, category, date, location, client, gear, caption + story per frame (always editable in every layout), layout picker with live preview, journal note, publish/draft switch, and a direct **View in Gallery** shortcut for published albums.
- **Gallery wall:** poster hero, ticker, category chips, search, sort, asymmetric album grid, next-album navigation, empty and no-result states, draft notice for unpublished album links.
- **Album page:** four layout styles — **Contact**, **Mosaic**, **Feature** and **Editorial** — with captions under the photo in Contact / Mosaic / Feature and in the side margin on Editorial (story too; below the photo on mobile). Full-screen lightbox with keyboard, swipe, idle-hide controls and fullscreen; spec table, journal note, Copy link, Edit in Studio.
- **Constraints:** static demo — no backend, no accounts, no analytics, no payment, no client-delivery features; uploads are capped only by browser storage quota. Feedback is local-only until `feedbackEndpoint` is configured, and is not seeded. `SITE.githubUrl` is set (`oktaneiastudios/OKTN-STUDIO`); `downloadUrl`, `feedbackEndpoint` and `contactEmail` remain optional fill-ins in `src/data/site-config.js`.

## Brand Commitments

Final name **OKTN**, full form **Oktaneia** — a shoot archive that hangs like a magazine. Voice: terse, warm, photographic — labels in small mono capitals, sentences that sound like a photographer talking. Brand mark: the **Stacked Poster** logo — "OK" stacked over "TN." in Archivo Black outlines with an acid-yellow square period tilted −4°, shipped as SVGs in `assets/brand/` alongside an ink tile mark for favicon / app icon / top bar, and full-bleed 1024² / 400² social profile pictures in ink, paper and acid (`assets/brand/social/`). Visual direction evolved from the user's Ideas moodboard into one themable system: Gallery = warm paper, ink and acid-yellow neo-brutalist editorial; Studio = the same paper language in Light, monochrome dark charcoal in Dark, with em/acid used only for action and state. Hero line "SHOOT. KEEP. SHOW."; display type Archivo Black, UI Archivo, labels DM Mono.

## Evidence on Hand

- `Ideas/` — six reference screenshots (two admin dashboards, two neo-brutalist shop, two brutalist editorial catalog), kept untouched as moodboard evidence.
- `assets/seed/` — 39 locally hosted sample photographs (800 / 1600 px, 78 files) from Lorem Picsum (Unsplash authors), used only as labelled sample data.
- `assets/fonts/` — self-hosted Archivo Black, Archivo (variable) and DM Mono (OFL).
- `src/data/seed-albums.js` — five sample albums with realistic captions/stories; `src/data/site-config.js` — editable copy, the live GitHub URL and remaining optional link fields.
- `assets/brand/` — the OKTN **Stacked Poster** logo kit: `oktn-stacked.svg` (outlined Archivo Black "OK" over "TN." with an acid square period tilted −4°), `oktn-stacked-reversed.svg` (paper letters for ink grounds), `oktn-mark.svg` (ink tile mark used in the Gallery top bar, Studio sidebar and favicon), `oktn-logo-sheet.png` (1200×800 reference sheet); `assets/apple-touch-icon.png` is the 180×180 tile mark.
- `assets/brand/social/` — social profile pictures: full-bleed 1024×1024 and 400×400 PNGs in ink (primary), paper and acid, SVG masters, and `oktn-profile-preview.png` (1200×800 sheet of square, rounded and circle crops from 96px to 20px).
- `assets/og-under-change.png` — 1200×630 link-preview card for the live holding page (Stacked Poster logo, "Under major change.", "Being rebuilt. Reopening soon." notice card and burst with the Work in progress stamp on paper/acid).
- `v0.4.1` tag + GitHub Release — the last public build's source snapshot (app shell, earlier links, history bundle/notes in local backups outside the repo).
- `CHANGELOG.txt` — plain-text, **curated** release history parsed by the landing page: four visitor-facing milestones (currently at `[0.4.1]` The Stacked Poster, `[0.3.0]` Early access, `[0.2.0]` The Oktaneia showcase, `[0.1.0]` First PROOF build). Internal engineering notes live in the gitignored, local-only `DEVLOG.md`, never in the public log.

## Product Principles

- Ingest is the product: adding a shoot must be fast, forgiving and visibly rewarding.
- Two rooms, one grammar, one theme: Studio and Gallery share labels, categories, layout names and the Light / Dark + preset palette; Light wears paper in both rooms, Dark is crisp monochrome.
- Photos are the hero: chrome frames the work, captions sit close to the photo, and the Editorial margin never crops a frame.
- Show, don't claim: every control changes something real — layout pickers preview, theme toggles apply to the whole site, View in Gallery opens the real album.
- Local-first honesty: sample albums are labelled, feedback is never seeded or faked, storage is stated plainly, and the showcase says what the download is while the packaged release is still on the way. When work pauses, say so plainly — the holding page names the pause, credits the feedback and points to the saved last build.

## Accessibility & Inclusion

Keyboard-operable controls throughout (filters, uploads, reorder, lightbox, menus, settings), visible focus rings, semantic landmarks and labels, reduced-motion honored for marquee, transitions and chart animation, touch targets kept usable on phones, and text/background contrast held to WCAG AA in Light, Dark and every preset — including text placed on accent fills (`--on-acid` / `--on-em` are always dark ink).
