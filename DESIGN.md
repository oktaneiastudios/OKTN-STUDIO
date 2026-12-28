---
name: OKTN
description: OKTN (Oktaneia) — a local-first shoot archive and showcase site: a paper-editorial Gallery and a Studio that share one Light/Dark theme and four colour presets.
colors:
  paper: "#f2eee4"
  paper-2: "#e8e2d2"
  paper-3: "#fbf8f0"
  ink: "#0e0e0c"
  ink-soft: "#46443c"
  muted: "#5e5a4e"
  acid: "#efe03c"
  on-acid: "#0e0e0c"
  tint-lavender: "#d6c7f5"
  tint-peach: "#f7c7a2"
  tint-mint: "#bde8d2"
  tint-sky: "#b9d9f2"
  tint-pink: "#f6bcd3"
  em-text: "#5c5200"
  dark-paper: "#0d0d0c"
  dark-panel: "#141413"
  dark-panel-2: "#222220"
  dark-ink: "#f2f2ee"
  dark-muted: "#9a9a94"
  ember: "#ff7a45"
  ember-ink: "#17100c"
  tide: "#5fd2e3"
  bloom: "#ee93d6"
typography:
  display:
    fontFamily: "Archivo Black, Arial Black, Helvetica Neue, sans-serif"
    fontSize: "clamp(3.4rem, 10.6vw, 11.4rem)"
    fontWeight: 400
    lineHeight: 0.8
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Archivo Black, Arial Black, Helvetica Neue, sans-serif"
    fontSize: "clamp(2.2rem, 5.4vw, 5.4rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  subtitle:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.005em"
  label:
    fontFamily: "DM Mono, Cascadia Mono, Consolas, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.1em"
  stat:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 2.5vw, 2.15rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.03em"
rounded:
  crisp: "2px"
  field: "10px"
  panel: "14px"
  pill: "99px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "22px"
  xl: "36px"
  page-gutter: "clamp(16px, 2.4vw, 36px)"
components:
  button-gallery-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.crisp}"
    padding: "12px 18px"
  button-gallery-acid:
    backgroundColor: "{colors.acid}"
    textColor: "{colors.on-acid}"
    typography: "{typography.label}"
    rounded: "{rounded.crisp}"
    padding: "12px 18px"
  button-studio-primary:
    backgroundColor: "{colors.acid}"
    textColor: "{colors.on-acid}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.field}"
    padding: "0 16px"
  card-studio:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(15px, 1.7vw, 21px)"
  chip-filter-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.crisp}"
    padding: "8px 11px"
  tag-category:
    backgroundColor: "{colors.tint-mint}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.crisp}"
    padding: "5px 8px"
  field-studio:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.field}"
    padding: "0 12px"
---

# Design System: OKTN

## Overview

**Creative North Star: "Two Rooms, One Theme"**

OKTN (full name **Oktaneia**) is a shoot archive app with two rooms joined by a single object — the frame — and a single theme, presented by a separate web-only showcase site. The **Gallery** is the app's front room: a warm paper editorial world of Archivo Black poster type, ink rules, acid-yellow tape, category tints and hard offset shadows. Its landing page is the showcase itself: a hero that says what OKTN is ("SHOOT. KEEP. SHOW.") and marks the build as early access, an acid ticker, a Download band with the GitHub card, About Me, an empty-starting Feedback desk, the published album wall and a curated Change log of public milestones parsed from `CHANGELOG.txt` (internal engineering notes never appear here). **The website and the app live in two repositories:** `oktaneiastudios/OKTN-STUDIO` is web-only (the public site, brand kit including social exports, change log and docs), and `oktaneiastudios/OKTN-GALLERY` holds the working app source and its release downloads. **While the rebuild is underway the public front door is a holding page** in the same language — "Under major change." in poster type closed by the acid square period, a "Work in progress" burst, an inverse "Being rebuilt now." band, thanks for the feedback and a link to the last public build v0.4.1; the website ships no app modules and no sample albums, and every deep link to the old in-site demo is answered by the "Old link" strip. The brand mark is the **Stacked Poster** logo — outlined Archivo Black "OK" stacked over "TN." with an acid square period tilted −4° — and a compact ink tile version of it sits in the holding top bar, Gallery top bar and Studio sidebar.

The **Studio** is the workspace behind it. It no longer owns a separate darkroom palette: it shares the Gallery's vocabulary so the two rooms read as one product. In **Light** the Studio is paper too — framed by hairline rules, soft ink offsets and card panels on stock paper, with the accent used only for actions and state. In **Dark** the whole site is pure monochrome: near-black paper, light ink, light accents with dark ink on top. Presets — **Ember**, **Tide** and **Bloom** — swap the paper family and accent across both rooms, while **Oktaneia Paper** stays the default.

The app refuses the generic dashboard-plus-grid portfolio. The Gallery behaves like a printed photography magazine; the Studio behaves like a precise editorial tool. Moving between rooms is a gesture: a soft curtain reveal in browsers that support View Transitions, an instant cut elsewhere, and no motion at all under `prefers-reduced-motion`. Fonts are self-hosted (Archivo Black, Archivo variable, DM Mono); status is stated plainly ("Saved in this browser", "Early access demo", "Currently under major change" on the website), sample albums stay and are flagged, and feedback is never seeded — the board starts empty and keeps entries in the browser with a GitHub issue link to `oktaneiastudios/OKTN-GALLERY` for real reports.

**Key Characteristics:**
- Two rooms, one theme: `data-theme` (`light` | `dark`) and `data-preset` (`paper` | `ember` | `tide` | `bloom`) on `<html>` drive both Gallery and Studio.
- Light = warm paper `#f2eee4` + ink `#0e0e0c` + acid `#efe03c` in both rooms; Dark = near-black `#0d0d0c` + light ink `#f2f2ee` + monochrome accent `#f2f2ee`.
- Poster type on paper, mono labels and hard offset shadows in the Gallery; Archivo controls, 10–14px tool radii and hairline borders in the Studio.
- Captions travel with the frame: under the photograph in Contact, Mosaic and Feature; in the side margin on Editorial (with the story); always editable in the editor regardless of layout.
- Motion that settles: titles, tiles and dialogs rise into place and stop; nothing bounces.
- Two repositories, one voice: the web-only `oktaneiastudios/OKTN-STUDIO` site serves the holding page (only `tokens.css`, `base.css` and `styles/holding.css` — no app modules — with its own Light/Dark switch honouring the saved theme and a pointer to tag `v0.4.1` as the last public build), while `oktaneiastudios/OKTN-GALLERY` holds the app source and its release downloads.

## Colors

Colour is a three-layer token system in `styles/tokens.css`: a **Light** base (`:root, :root[data-theme="light"]`), a **Dark** base (`:root[data-theme="dark"]`), and **preset** overrides (`:root[data-preset="…"]` for Light, `:root[data-theme="dark"][data-preset="…"]` for Dark). The Studio's `--s-*` tokens are aliases over the same paper/ink/accent set, so one theme change repaints both rooms.

### Primary
- **Acid Yellow** (#efe03c, Light Paper): the one loud voice — ticker strip, burst sticker, primary Gallery button, link-underline wipes, selected promo fills, emphasis highlights. **On-acid ink** (#0e0e0c, `--on-acid`) is the only colour ever placed on it.
- **Monochrome accent** (Dark Paper, `--acid` #f2f2ee): in Dark the accent turns light and inverters flip — acid fills become light rectangles carrying dark ink, while ink-filled buttons carry light text.
- **Presets** swap the accent and paper together: **Ember** vermilion `#ff7a45` on warm sand `#f4ece3` (dark `#ff7a52` on `#110d0b`), **Tide** cyan `#5fd2e3` on sea-glass `#eef0ea` (dark `#6edbea` on `#0a0f10`), **Bloom** lilac-pink `#ee93d6` on orchid paper `#f4edf2` (dark `#f09be0` on `#0f0b0e`).
- **Accent text on paper** uses `--em-text` (Paper Light #5c5200; Ember #a63a14; Tide #0b6577; Bloom #8a2a6c) and `--em-text-strong`; in Dark the preset text accents brighten to stay AA on the dark ground.

### Secondary
- **Category Tints** — lavender #d6c7f5 (Wedding), peach #f7c7a2 (Portrait), mint #bde8d2 (Street), sky #b9d9f2 (Landscape), pink #f6bcd3 (Studio), acid #f0e05a (Editorial). Tag fills in the Gallery, 8px dots in the Studio lists and chart-bar fills in the category breakdown so a category reads the same in both rooms. Each preset carries its own tints; Dark presets use deep tinted neutrals for tag fills.
- **Signal colours** — amber is for drafts and "required" flags, red for destructive actions and confirm-delete. In Dark they resolve to light mono/ink so contrast holds.

### Neutral
- **Light paper** — Paper #f2eee4 (page, Gallery + Studio ground), Paper-2 #e8e2d2 (recessed blocks, Studio sidebar/fields), Paper-3 #fbf8f0 (raised paper, panels, cards). **Ink** #0e0e0c for headlines, borders and inverse bands; **Ink-soft** #46443c for body copy; **Muted** #5e5a4e for mono labels. Hairlines are `rgba(14,14,12,0.16)` (`--rule`) and stronger rules `rgba(14,14,12,0.46)` (`--rule-strong`).
- **Dark** — ground #0d0d0c, raised steps #171716 / #20201e, ink #f2f2ee, soft ink #bcbcb6, muted #9a9a94, rules `rgba(242,242,238,0.16)` / `0.46`. **Studio panels in Dark** step through `--s-side-bg` #10100f, `--s-panel` #141413, `--s-panel-2` #1a1a18, `--s-panel-3` #222220; hairlines `rgba(242,242,238,0.1)` and `0.22`.
- **Inverse bands** keep their own roles: the dark Download band (`--cta-bg` #0e0e0c, ink #f2eee4, accent var(--acid)) stays dark in Light and flips to a raised dark panel in Dark; the lightbox is always near-black.

### Named Rules
**The Paper Is Never White Rule.** The Light Gallery and Light Studio ground is stock paper (#f2eee4), never `#fff`. Pure white is only ever the lightest highlight inside a photograph or an input focus wash.

**The On-Acid Rule.** Anything sitting on `--acid` or `--em` must take `--on-acid` / `--on-em` (always a dark ink), never `--ink` — in Dark `--ink` is light and would vanish on the accent. This covers ticker text, the burst sticker, hovered toggles and links, checked rating cells, open changelog toggles, and Studio primary buttons.

**The Acid Budget Rule.** In Light, acid appears on at most two elements per viewport in the Gallery (for example ticker + one primary button); everything else earns attention through scale and ink. In Studio, accent is reserved for the primary action, selected state and data marks — never decoration.

**The One Theme Rule.** No room owns a palette. `data-theme` and `data-preset` live on `<html>`, are written to `localStorage['oktn-theme']` by the theme engine in OKTN GALLERY (`src/lib/theme.js`) and by the website's inline boot script and Light/Dark switch, and are applied before first paint. New UI in either repository must consume tokens (`var(--paper…)`, `var(--ink…)`, `var(--acid)`, `var(--on-acid)`, `var(--s-…)`, `var(--em)`, `var(--em-text)`) instead of hard-coded colours.

## Typography

**Display Fonts:** Archivo Black (self-hosted woff2) for poster headlines, showcase section titles, album titles, tile titles, the giant footer wordmark, the ticker and the Editor's cover preview; its 400 weight is intentionally heavy and never synthesized bold.
**Body Fonts:** Archivo variable (100–900, 62–125% width) runs every Studio control, form, table, dashboard figure and paragraph; DM Mono (300/400/500, self-hosted) speaks for every label, metadata, count, date, spec table, ticker copy and nav item.

### Hierarchy
- **Logo — Stacked Poster (`assets/brand/`)**: outlined Archivo Black letterforms ("OK" on the first line, "TN" on the second; 1000-unit em, −45 tracking, 0.8 line-height) with an acid `#EFE03C` square period (216 units + 22 ink stroke, rounded `rx 7`, rotated −4°) after the N. Primary `oktn-stacked.svg` is ink `#0E0E0C` on transparent (1836×1660 box with 80-unit pad); `oktn-stacked-reversed.svg` swaps the letters to paper `#F2F2EE` for ink grounds; `oktn-mark.svg` is a 256 ink tile (`rx 54`) carrying the reversed lockup at 34px in the holding top bar, Gallery top bar and Studio sidebar (30px ≤720px), 16–32px as favicon. Social profile pictures (`assets/brand/social/`: `oktn-profile-ink.svg`, `oktn-profile-paper.svg`, `oktn-profile-acid.svg` + 1024² and 400² PNGs) are full-bleed 1:1 avatars on `#0E0E0C` / `#F2EEE4` / `#EFE03C` with the lockup centred at `scale(0.41394)` (700×621px at 1024px) so the farthest point (the T's bottom-left corner) clears the inscribed circle by 44px; the acid avatar swaps the period fill to paper `#F2F2EE`. Never retype it in CSS.
- **Display** (Archivo Black, showcase hero `clamp(3.4rem, 10.6vw, 11.4rem)`, 0.8 line-height, -0.04em tracking; giant footer mark `clamp(5.4rem, 24.4vw, 24rem)`): the landing hero "SHOOT. KEEP. SHOW." and the closing OKTN footer wordmark; the ticker uses the same face at label scale (12.5px, 0.08em tracking). Fills the viewport by design; never used inside cards. The holding hero "Under major change." runs `clamp(3.5rem, 13.4vw, 13.2rem)` at 0.82 line-height, nowrap per line, each line sized to fit the left column, with an acid square period (`em::after`, 0.2em, 0.03em ink stroke, radius 0.035em, −4°) closing "CHANGE" in place of a typed full stop.
- **Section / Headline** (Archivo Black, `clamp(2.3rem, 6.2vw, 6.2rem)`, 0.88 line-height, -0.035em tracking): showcase section titles such as "Take OKTN home." and "Published shoots.", with `<em>` highlights as acid blocks carrying on-acid ink. Album titles sit at `clamp(2.7rem, 8vw, 8.2rem)`; tile and album-row titles drop to label scale so the photograph leads.
- **Body** (Archivo 400, 16–19px, 1.5–1.65 line-height, 54–60ch measure): ledes, About Me copy, journal notes, form inputs and Studio supporting copy.
- **Label** (DM Mono 400/500, 9–12px uppercase, 0.07–0.11em tracking, line-height 1): eyebrows like "(01) — WHAT THIS IS", nav links, buttons, chips, table headers, spec tables, badges, frame index chips and footer rows.
- **Stat / Numeric** (Archivo 600 tabular, `clamp(1.7rem, 2.5vw, 2.15rem)`, 1.05 line-height, -0.03em tracking, in Studio stat cards; DM Mono tabular for feed-style counters, lightbox index and album numbers): counts and percentages, with a 28px radius-8 icon chip top-right of each card.
- **Editorial margin** (Archivo Black numerals 01–10 at ~2.9rem, DM Mono mono-caps filename/meta, Archivo body caption at ~1.1rem, body story at 0.9rem / 1.6): each numbered frame on the Editorial layout pairs a large index, a short ink rule, the file meta, the caption in the margin and the story paragraph.

### Named Rules
**The Poster Or Print Rule.** On paper, type is either poster (Archivo Black, huge, uppercase, tight), running body (Archivo at reading size) or print label (DM Mono, tiny, tracked, uppercase). Archivo is never a display face on paper, and DM Mono never carries a paragraph.

**The Hard Shadow Rule.** Paper never blurs and tools never stamp: Gallery and showcase surfaces raise elements with solid zero-blur ink or accent offsets; Studio panels use hairline borders, soft shadows and inset highlights instead.

## Layout

- **Holding page (live, `index.html`)**: full-height flex column on `var(--paper)` with no app stylesheets. Sticky 64px top bar (`hold-head`: tile mark at 34px, bordered "Changes underway" pill with a blinking 7px acid square, "Oktaneia · Shoot archive" mono line that hides ≤720px, Light/Dark switch) — 58px ≤720px with the mark at 30px. 38px acid ticker (`hold-ticker`, two identical groups for the seamless −50% loop, star glyph separators). Hero grid `minmax(0, 1.5fr) minmax(250px, 0.72fr)` (single column ≤1000px) with `var(--gutter)` padding: left column carries the "(01) — Notice" kicker + "(02) …" tags, the three-line nowrap headline and the rotated "Work in progress" burst (absolute top-right, 78–116px, 68–76px on phones, dropped to `top: 28px` ≤1000px so it never covers the kicker or lines), right column the "(02) — What this means" lede, thanks copy, ink GitHub button and the "Last public build — v0.4.1" release link. Inverse `--cta-bg` band ("Being rebuilt now.") with a stamped "Last public build v0.4.1" right block and a 3-column step rule at ~35ch each (single column ≤720px). Bare "Old link" strip (`hold-old`, hidden unless the hash is a parked deep link) and a wrapping mono footer on paper. No app modules load.
- **Gallery showcase**: a single scrolling page with a sticky 64px top bar (`site-head`: the OKTN tile mark at 34px, primary nav — Gallery, Download, About me, Feedback, Change log, Studio — the version/full-name mono count, the Light/Dark pill toggle and "+ New shoot" ink CTA; on ≤1020px a menu button opens the nav drawer). Sections run full-bleed with `var(--gutter)` (`clamp(16px, 2.4vw, 36px)`): about hero (2-col `1.2fr / 0.8fr`), ticker, Download band (copy + GitHub card + 3-step strip), About Me (2-col `0.82fr / 1.18fr`), Feedback (form left + score summary and list right, 2-col `0.94fr / 1.06fr`), wall (head + chips + search + sort + grid), Change log (split head + accordion entries), CTA band, footer wordmark.
- **Album wall**: CSS grid of tiles, first tile spanning wider, tiles framed with 2px radius, cover crop 16:10-ish, index number top-left, category tag, date, title and frame count. Editorial caption sits close under the photo: Contact (single column, 1–2 up), Mosaic (6-col grid, spans 2/3/4/6), Feature (full / pair rows with offset text).
- **Editorial album layout**: 12-column grid per frame; 9 columns of photograph (left `1 / span 9` for odd frames, right `4 / span 9` for even), 3-column side margin holding the index, rule, filename, caption and story (`grid-column: 10 / span 3`, moved to `1 / span 3` on the right for mirrored frames). Photographs are never cropped: the stage is centred with `object-fit: contain`, `max-height: clamp(300px, 76svh, 860px)`, `width: auto`. Below 820px each row becomes a column: photo → compact aside (index + caption, story hidden) → story block printed under the photo.
- **Studio shell**: fixed sidebar 240px (branded by the `oktn-mark.svg` ink tile at 34px beside the "OKTN / Studio" label) + fluid content frame; sticky 58px top bar (`s-top`) with breadcrumbs, saved-status pill, Light/Dark toggle and Gallery link. Main column caps at 1400px with responsive page padding. Stat cards are a 4-up grid, dashboard splits into chart + category breakdown, library is a full-width table, editor is a 2-column grid (main form + sticky preview/side column) down to 1020/1180px, then a single column.
- **Studio breakpoints**: 1380 / 1240 / 1180 / 1120 / 1020 / 900 / 860 / 760 / 720 / 560 / 420. The library table folds columns progressively (>1380 all seven; ≤1380 folds Layout; ≤1240 folds Updated and drops the View-in-Gallery label to an icon; ≤1120 folds Library Category and Dashboard date, both restored across 861–1020 while the sidebar is tucked away; ≤720 fixed ALBUM / STATUS / ACTIONS with edit collapsed to the album-title link; ≤560 tightens actions to 26×28px and the last column to 64px). Settings presets stack below 760px.
- **Mobile (≤720/≤560)**: Gallery top bar shrinks to 58px, nav becomes a drawer; hero stacks; feedback summary moves below the form; wall tiles go full-width; Studio sidebar becomes an off-canvas drawer with scrim; editor frames 2-up >760px, 1-up below; touch targets stay ≥40px.

## Elevation & Depth

**Hard offset shadows on paper, soft lifts in the tools.** Gallery and showcase surfaces sit on stock paper like letterpress blocks: buttons, cards, the feedback form, tiles and rating checks cast solid, blur-free offsets in ink or accent (`.btn--ink` `3px 3px 0 var(--acid)`, hover `5px 5px 0`, active `2px 2px 0`; `.btn--acid` `4px 4px 0 var(--ink)`; `.fb-form` `6px 6px 0 var(--ink)`; `.mode-toggle:hover` `2px 2px 0 var(--ink)`; ticker and sticker drop-shadows). Studio uses layered softness: hairline borders (`--s-line` / `--s-line-2`), faint inner highlight (`--s-card-shadow`), and short directional shadows (`--s-shadow-sm/md/lg`).

- **Gallery hard offsets**: 2–6px solid ink or acid offsets; no blur. The sticker and buttons use a hard drop shadow; tiles lift with a small translate and the ink frame not a glow.
- **Studio soft depth**: cards and panels are raised by `1px solid var(--s-line)` + `--s-card-shadow` (inset top highlight) in Light; in Dark the gradient panel + deep shadow (`0 16px 34px -18px rgba(0,0,0,.7)`) separates layers.
- **Live preview & dialogs**: the editor's preview card mimics paper inside a panel — raised by `--s-shadow-md` with a paper ground (`--paper`) and on-acid preset category fill; confirm dialogs and the lightbox sit on dark scrims (`--s-dialog-backdrop`, `--lb-bg`), the only intentional room-crossing.
- **Tooltips** are dark ink chips (`--s-tooltip-bg` #0e0e0c Light / #242422 Dark) with light text and accent numerals.
- **Ticker & sticker**: solid accent blocks with 1.5–1.8px ink strokes and 0-blur drop shadows — print artifacts, not UI chrome.

## Shapes

- **Crisp paper (2px)**: Gallery buttons, chips, tags, inputs, tile frames, feedback cells — paper is cut square, with at most 2px radius. Category tags and frame index chips read as rubber stamps.
- **Fields (10px)** and **panels (14px)**: Studio controls, primary buttons (height 40px, 34px small), layout cards (12px), preview frame (12px), editor cards, stat cards, settings cards. Radii live in the 9–14px band and never become pills except the mode toggle track and status pills.
- **Pill (99px)**: Light/Dark mode switch track (38×22px) and its 18px thumb; `set-current` status capsule; small count pills in chart headers.
- **Rules**: Gallery borders are 1–1.5px ink hairlines that read as printed rules; Studio borders are 1px translucent ink/light lines. Squared accents (the logo's tilt-rotated acid period, the rounded ink tile mark, bullets, category dots) are the recurring geometric signature.

## Components

- **Holding page (`hold-*` in `styles/holding.css`)**: standalone pieces on the shared tokens. Status pill: DM Mono 10px caps with a 7px acid square that pulses between 1 and 0.3 opacity. Light/Dark switch: bordered mono chip with sun/moon glyph and label, swapping in dark, reads `aria-pressed` + next-mode label, and writes the same `oktn-theme` key as the app. Ticker: 38px acid strip, Archivo Black 12.5px caps, 46s loop, pauses on hover. "Work in progress" burst: 26-point starburst path filled `--acid` with a 1.8 ink stroke, hard 3px 4px drop shadow, 9° body rotation and −5° text, 8–10px Archivo Black on `--on-acid`. GitHub button: 2px-radius ink chip with hard acid offset (`3px 3px`, hover 5px lift, active 2px press) and a nudging ↗ arrow; the release link is a DM Mono caps link with a 1.5px acid underline wipe. Old-link strip: paper-2 band with a bordered index label and one sentence. Inverse band reuses `--cta-*` so presets tint the `em` highlight, stamp numeral and step numbers; footer links hover to an acid fill with on-acid ink. Reduced motion disables the ticker, pulse and transitions globally.
- **Logo (`brand`, `brand__mark`, `s-brand__mark`)**: the Stacked Poster kit in `assets/brand/` — `oktn-stacked.svg` (ink outlines on transparent), `oktn-stacked-reversed.svg` (paper letters + ink-stroked acid period on ink grounds) and `oktn-mark.svg` (256 ink tile `rx 54` carrying the lockup with an acid period). The Gallery top bar renders the tile mark at 34px (30px ≤720px) with no text label; the Studio sidebar reuses it at 34px beside the "OKTN / Studio" text. Hover tilts the mark (−3° Gallery, −4° Studio) and press scales it 0.95, 160ms spring; focus keeps the standard ring. Favicon and the 180px Apple touch icon are the same tile mark; `assets/brand/oktn-logo-sheet.png` is the 1200×800 reference sheet. The social exports in `assets/brand/social/` are full-bleed 1024×1024 PNGs (ink, paper, acid) plus 400×400 copies, SVG masters and `oktn-profile-preview.png` (1200×800 sheet of square, rounded and circle crops from 96–20px); no corners are baked in because platforms crop to circle or rounded square.
- **Gallery buttons (`btn`, `btn--ink`, `btn--acid`, `btn--line`)**: DM Mono uppercase 11.5px, 12px 18px padding, 2px radius, 1.5px ink border, hard offset shadow; hover translates -2px with a larger offset and (for link-style buttons) an acid fill with on-acid ink. `.btn--acid` fills acid with on-acid ink.
- **Mode toggle (`mode-toggle`)**: a 34px-tall pill button with track, sliding thumb, sun and moon glyphs and an optional "Light / Dark" label (dropped ≤1240px in Gallery; Studio shows icon-only, 52px on the phone). In Light the sun rides the dark thumb in paper ink while the moon sits in ink on the light track; in Dark the thumb turns light, the sun takes `--on-acid` ink and the moon turns light on the dark track.
- **Ticker (`ticker`, `ticker__track`)**: full-bleed 38px acid strip (1.5px ink bottom rule) with a marquee track of Archivo Black 12.5px caps items separated by small star glyphs; pauses on hover; static and horizontally scroll-free under reduced motion. Always `color: var(--on-acid)`.
- **Burst sticker (`sticker`)**: rotated acid starburst (SVG) top-right of the hero linking to the Change log ("v0.4.1 / Stacked poster" from `SITE.version` / `SITE.versionName`); Archivo Black 10–13px caps label in on-acid ink.
- **Download band (`dl-band`) + GitHub card (`gh-card`)**: near-black full-bleed band with label, Archivo Black headline, body copy, primary acid download button (direct release with `download`, "Get it on GitHub" while only `githubUrl` is set, or pending state with an on the way note) and an outlined GitHub card showing the mark, "Source on GitHub" once `githubUrl` is live (repo path in DM Mono, ↗ cue), or "GitHub — repo in progress" with a `githubNote` tag until then. Three-step strip (`dl-steps`) explains get files / run locally / make it yours.
- **Showcase section (`show`, `show__head`, `show__lede`)**: shared rhythm for About Me / Feedback / Change log: bordered section, label eyebrow, Archivo Black h2 (`em` as acid block), lede at ~60ch, 2-col body.
- **About point (`about__point`)**: numbered Archivo Black index (`about__n`) + title + paragraph in a ruled list of three, beside a lead paragraph and signature ("The photographer behind OKTN").
- **Feedback (`fb-grid`, `fb-form`, `fb-item`)**: left column is the form on a paper-3 card with 1.5px ink border and 6px ink offset; rating cells are 42px square 2px-radius toggles (checked = ink fill with accent star; in Dark on-acid star), name/role pair inputs and comment textarea framed in ink, ink-filled submit with acid offset; right column is the "Recent feedback" board (score summary in a paper-2 panel: large Archivo Black average numeral, star row, five 7px track bars, then numbered entries with a "Remove" button on your own entries, 2px-radius ink borders, comment, name/role/time; with no entries it shows "No feedback yet." plus a `.fb-board__note` explaining the board starts empty, saves in-browser, and linking to a pre-filled GitHub issue when the repo is live); removing your own entry asks for confirmation in the shared dialog. In Dark the tokens flip both: the form becomes a raised dark card with a light ink offset shadow, the score panel darkens to panel-2, and rating cells stay dark with light ink borders.
- **Change log (`log-entry`, `log-entry__tog`)**: accordion entries in a 96px-version / title / date / 32px grid; the chevron toggle is a 30px circle with a 1px ink border, turning acid with `--on-acid` ink and rotating 180° when open; body bullets are 6px acid squares with ink borders beside 14.5px copy. Entries come from `CHANGELOG.txt` and are **curated public milestones only** — newest first, latest open by default; internal dev notes live in the gitignored `DEVLOG.md` and never reach this section.
- **Gallery wall chrome**: category filter chips (mono caps, 1px ink border; active = ink fill with paper text, inverting automatically in Dark), search field with icon, sort select styled like a chip. Chip counts use `inherit` so they survive every theme.
- **Album tiles & frame figures**: `.tile` anchor with index badge and arrow cue on the frame, category tag, date, title, frame count and optional location; `.frame` figure with optional `.frame__num` chip and `.frame__cap` (mono index + caption or filename, `is-meta` dimmed when no caption). In Editorial, `.ed-story` is a hidden sibling of `.frame` on desktop and becomes the visible below-photo story under 820px.
- **Lightbox (`lb`)**: fixed near-black shell with mono title (accent colour), counter, close button, prev/next buttons with acid hover, image on dark, caption strip, idle-hide controls, keyboard/swipe/fullscreen support.
- **Studio buttons (`sbtn`)**: 40px-tall Archivo 600 13.5px, 10px radius; `.sbtn--em` fills `--em` with `--on-em` ink and the primary shadow tokens (3px 3px 0 ink offset in Light, soft lift in Dark, hovering to 4px 4px 0 / deeper lift); `.sbtn--ghost` is panel-2 with a hairline border; `.sbtn--danger` uses the danger tokens. Icon buttons (`s-iconbtn`) are 30px squares with 8px radius ghost-styled controls.
- **Studio stat cards (`s-card`, `s-stats`)**: paper-3 panel (`--s-card-bg`: #fbf8f0 in Light, #141413 in Dark), 14px radius, 1px hairline, inner highlight; DM Mono label top-left with a 28px radius-8 icon chip top-right (panel-3 fill, hairline), Archivo 600 value, small captions (accent links for live counts).
- **Studio charts**: bar chart in an 8-slot grid with bars up to 48px wide, gradient accent fill and glow, hover tooltip (dark chip with light text), dashed zero bars, baseline with DM Mono month labels; category breakdown rows with 8px category dot, name, 6px pill track and DM Mono count.
- **Studio tables (`s-table`)**: DM Mono 10px uppercase headers, Archivo UI rows with album thumb (44×33, 6px radius), title + meta, status pill, category pill, action cluster (view eye, edit pencil, delete). Row actions reveal View in Gallery label at ≥1241px.
- **Studio editor (`ed-*`)**: upload dropzone with dashed border and accent-drag wash; frame cards (`.ed-fcard`) each carry a thumbnail with index badge, filename/dimensions/size + Cover badge + remove button, caption input (140 max) and story textarea (420 max) always visible with layout-dependent hint and placeholders; layout picker (4 tiles, active tile accent-bordered + accent tint, with miniature mock); sticky preview card (`ed-preview__card`) mirroring title, category tag (always on-acid ink on the category-coloured fill), cover and meta, an approximate layout mock, and the Visibility card (Published / Draft radio, primary save button "Publish album" or "Save changes", Cancel). Published albums also get a direct "View in Gallery" link in the editor head.
- **Studio Settings (`set-*`)**: mode cards (Light / Dark) with miniature preview illustrations and radio selection, preset grid of cards (name, note, 3-swatch strip, check disc on active, "Soon" badge on Custom, active state accent-bordered with soft accent tint), current-theme pill in the header, reset button in the footer.
- **Toasts & dialogs**: toast in fixed ink/paper chip (4px offset shadow; flips to a light chip in Dark) bottom-centre; native `<dialog>` confirm with title, body, Cancel + destructive Confirm; focus returns to trigger.

## Do's and Don'ts

- **Do** treat Light and Dark as equals: test every new surface in Light, Dark and at least one preset (Ember/Tide/Bloom).
- **Do** put `--on-acid` / `--on-em` ink on every acid or accent fill, and `--paper` ink on every `--ink` fill — never reuse `--ink` on an accent.
- **Do** keep Light paper on stock `#f2eee4` (or the preset's paper) in both rooms; never use pure `#fff` as a surface.
- **Do** keep hard, zero-blur offset shadows and 2px corners in the Gallery; soft 10–14px radii and hairline borders in the Studio.
- **Do** draw the OKTN logo from the outlined Stacked Poster SVGs (`assets/brand/`): "OK" stacked over "TN." with the acid square period tilted −4°; use `oktn-stacked-reversed.svg` on ink grounds and `oktn-mark.svg` for small sizes (top bar, Studio sidebar, favicon, app icon) — never retype the mark as live text. For social profile pictures use the full-bleed 1:1 exports in `assets/brand/social/` (ink, paper or acid) so the lockup keeps its 44px clearance inside the circle crop; never re-crop the horizontal stacked SVGs into a square.
- **Do** reserve accents for action, selection and data: one primary accent element per viewport in the Gallery, accent only on primary actions/state in the Studio.
- **Do** render captions close to the photo: below the frame in Contact / Mosaic / Feature, in the side margin on Editorial (with the story), and never crop a photograph to make the grid fit — Editorial uses `object-fit: contain`.
- **Do** keep the caption and story fields editable in the editor for every layout so switching layouts never loses copy.
- **Do** state storage plainly ("Early access demo: saved in this browser only", "sample") and keep sample albums marked as sample in Studio; never seed feedback — the board starts empty ("No feedback yet.") with a GitHub issue link for real reports; show a clear pending state when a download/feedback endpoint is not configured.
- **Do** apply the theme before first paint (boot script + `html[data-theme]` / `data-preset`) and honour `prefers-reduced-motion` for the ticker, reveals, room curtain and chart animation.
- **Do** keep the public pause honest in the same voice: while the rebuild runs, `index.html` is the self-contained holding notice ("Currently under major change"), states that the early access demo is paused, thanks testers for the feedback and points to the last public build (`releases/tag/v0.4.1`), with every link live and the saved Light/Dark + preset honoured. Keep the website repository web-only and the working app in OKTN GALLERY, each with its own `v0.4.1` tag/release backup before parking or moving it.
- **Don't** use raw hex colours or `rgba()` in component CSS — consume tokens or `color-mix()` over them.
- **Don't** put text in `--acid` on `--paper` or `--ink`; accent text on paper uses `--em-text` / `--em-text-strong`.
- **Don't** use the accent for decoration, drafts or destructive states in the Studio (drafts are amber, destructive states are red / danger tokens).
- **Don't** show a draft album's contents on the Gallery wall — gate it with a notice and keep it out of counts.
- **Don't** mix room vocabularies: no paper letterpress blocks inside Studio panels, no soft glows or pill tracks on the Gallery wall, except the deliberate live preview card and dark confirm dialogs.
- **Don't** introduce bounce or elastic easing; motion decelerates and stops (`--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`).
- **Don't** publish engineering notes, file or token names, QA details or "version bump only" housekeeping in the public Change log — `CHANGELOG.txt` is curated, visitor-facing milestones only; internal notes stay in the gitignored `DEVLOG.md`.
- **Don't** leave the app reachable from the public website or ship dead ends: the website repo is web-only (no app source, no sample albums, no in-site demo), old deep links (`#/studio`, `#/album/…`) show the "Old link" strip, the holding page loads no app modules, and the parked `app.html` test shell stays out of both repos (it lives in tag `v0.4.1` and the local backups folder).
