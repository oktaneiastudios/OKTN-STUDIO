// OKTN — Gallery landing + shared public chrome (the showcase).
// One page: what OKTN is, download + GitHub, the published wall, About me, Feedback, Change log.

import { store } from '../lib/store.js';
import {
  $, $$, esc, icon, slug, pad2, debounce, fmtDate, fmtMonthYearLong, plural, CATEGORIES, stars,
} from '../lib/util.js';
import { buildRows } from '../lib/rows.js';
import { toast, confirmDialog } from '../lib/ui.js';
import { themeToggleHTML } from '../lib/theme.js';
import { loadChangelog } from '../lib/changelog.js';
import { SITE, ABOUT, DOWNLOAD, FEEDBACK_INTRO } from '../data/site-config.js';

/* Filter state survives route changes (coming back from an album keeps your place). */
const gState = { cat: 'All', q: '', sort: 'latest', to: '' };
const SORTS = ['latest', 'oldest', 'added', 'az'];

export function applyGalleryParams(params) {
  const cat = params?.get('cat');
  gState.cat = cat || 'All';
  gState.q = params?.get('q') || '';
  const sort = params?.get('sort');
  gState.sort = SORTS.includes(sort) ? sort : 'latest';
  gState.to = params?.get('to') || '';
  if (gState.to) {
    gState.cat = 'All';
    gState.q = '';
    gState.sort = 'latest';
  }
}

export function publicAlbums() {
  return store.getAlbums().filter((a) => a.status === 'published');
}

const BURST_PATH =
  'M50,0L57.61,11.75L69.13,3.81L71.67,17.57L85.36,14.64L82.43,28.33L96.19,30.87L89.25,42.39L100,50L88.25,57.61L96.19,69.13L82.43,71.67L85.36,85.36L71.67,82.43L69.13,96.19L57.61,88.25L50,100L42.39,88.25L30.87,96.19L28.33,82.43L14.64,85.36L17.57,71.67L3.81,69.13L11.75,57.61L0,50L11.75,42.39L3.81,30.87L17.57,28.33L14.64,14.64L28.33,17.57L30.87,3.81L42.39,11.75Z';

const NAV_ITEMS = [
  { to: 'gallery', label: 'Gallery' },
  { to: 'download', label: 'Download' },
  { to: 'about', label: 'About me' },
  { to: 'feedback', label: 'Feedback' },
  { to: 'changelog', label: 'Change log' },
];

const repoLive = () => /^https?:\/\//i.test(SITE.githubUrl || '');
/* Direct release link wins; otherwise the GitHub repo (or its release page) stands in. */
const dlHref = () => (/^https?:\/\//i.test(SITE.downloadUrl || '') ? SITE.downloadUrl : repoLive() ? SITE.githubUrl : '');
const dlLive = () => !!dlHref();
/* Pre-filled GitHub issue for early-access feedback (only once the repo is live). */
const repoIssuesUrl = () => {
  if (!repoLive()) return '';
  const body = [
    'What I tried:',
    '',
    'What worked:',
    '',
    'What broke or confused me:',
    '',
    'Browser / device:',
    '',
  ].join('\n');
  return `${SITE.githubUrl.replace(/\/+$/, '')}/issues/new?title=${encodeURIComponent('Early access feedback')}&body=${encodeURIComponent(body)}`;
};

/* ---- Public chrome ------------------------------------------------------- */
export function galleryHead(active = 'gallery', activeTo = '') {
  const current = activeTo || (active === 'gallery' || active === 'album' ? 'gallery' : '');
  const link = (it) => {
    const isCurrent = current === it.to;
    return `<a href="#/?to=${it.to}" data-jump="${it.to}" ${isCurrent ? 'aria-current="page"' : ''}><span>${it.label}</span></a>`;
  };
  return `
  <header class="site-head site-head--${active === 'album' ? 'album' : 'gallery'}" id="site-head">
    <a class="brand" href="#/" data-jump="top" aria-label="${SITE.name} (${SITE.fullName}) — home">
      <img class="brand__mark" src="assets/brand/oktn-mark.svg" width="34" height="34" alt="">
    </a>
    <nav class="site-nav" id="site-nav" aria-label="Primary">
      ${NAV_ITEMS.map(link).join('')}
      <a href="#/studio"><span>Studio</span></a>
    </nav>
    <div class="site-head__right">
      <span class="mono-count">v${esc(SITE.version)} · ${esc(SITE.fullName)}</span>
      ${themeToggleHTML({ compact: true })}
      <a class="btn btn--ink btn--sm btn--new-shoot" href="#/studio/new">${icon('plus')}<span>New shoot</span></a>
      <button type="button" class="site-menu-btn" id="site-menu-btn" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">${icon('menu')}</button>
    </div>
  </header>`;
}

export function tickerHTML() {
  const pubs = publicAlbums();
  const frames = pubs.reduce((n, a) => n + store.getFrames(a.id).length, 0);
  const items = [
    `${SITE.name} · ${SITE.fullName} v${SITE.version} · ${SITE.versionName}`,
    'Early access web demo — tell us what holds up',
    'Sample albums stay so you can try every layout',
    'Shoot → keep → caption → publish',
    `${plural(pubs.length, 'album')} · ${plural(frames, 'frame')} on the wall`,
    'Light · Dark · theme presets in Studio → Settings',
  ];
  const group = Array.from({ length: 3 })
    .flatMap(() => items)
    .map((t) => `<span class="ticker__item">${stars(1)}<span>${esc(t)}</span></span>`)
    .join('');
  const one = `<div class="ticker__group">${group}</div>`;
  return `<div class="ticker" aria-hidden="true"><div class="ticker__track">${one}${one}</div></div>`;
}

export function galleryFooter() {
  const ghLink = repoLive()
    ? `\n        <a href="${esc(SITE.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
    : '';
  return `
  <footer class="g-foot">
    <p class="g-foot__mark" aria-hidden="true">${SITE.name}.</p>
    <div class="g-foot__row">
      <span>© 2026 ${SITE.name} — ${esc(SITE.fullName)} · shoot archive · v${esc(SITE.version)} ${esc(SITE.versionName)}</span>
      <nav class="g-foot__links" aria-label="Footer">
        <a href="#/?to=gallery" data-jump="gallery">Gallery</a>
        <a href="#/?to=about" data-jump="about">About me</a>
        <a href="#/?to=download" data-jump="download">Download</a>
        <a href="#/?to=feedback" data-jump="feedback">Feedback</a>
        <a href="#/?to=changelog" data-jump="changelog">Change log</a>
        <a href="#/studio">Studio</a>${ghLink}
        <a href="https://picsum.photos" target="_blank" rel="noopener noreferrer">Sample photos · Lorem Picsum ↗</a>
      </nav>
    </div>
  </footer>`;
}

/* ---- Download band ------------------------------------------------------- */
function downloadSection() {
  const hasRepo = repoLive();
  const repo = esc(SITE.githubLabel || 'github.com/oktaneiastudios/OKTN-STUDIO');
  const dlUrl = dlHref();
  const dlDirect = /^https?:\/\//i.test(SITE.downloadUrl || '');
  const dlBtn = dlUrl
    ? `<a class="btn btn--ink btn--lg" href="${esc(dlUrl)}"${dlDirect ? ' download' : ' target="_blank" rel="noopener noreferrer"'}>${dlDirect ? icon('download') : icon('github')}<span>${dlDirect ? 'Download the app' : 'Get it on GitHub'}</span></a>`
    : `<button type="button" class="btn btn--ink btn--lg" data-action="download-pending">${icon('download')}<span>Download the app</span></button>`;
  const dlNote = dlDirect
    ? `Direct download · v${esc(SITE.version)}`
    : hasRepo
      ? 'Repo on GitHub · packaged download coming soon'
      : esc(DOWNLOAD.comingSoon);
  const ghInner = `
      <span class="gh-card__ico">${icon('github')}</span>
      <span class="gh-card__txt">
        <strong>${hasRepo ? 'Source on GitHub' : 'GitHub — repo in progress'}</strong>
        <code>${repo}</code>
      </span>
      <span class="gh-card__go">${hasRepo ? icon('arrow-up-right') : `<span class="gh-card__tag">${esc(SITE.githubNote || 'Coming soon')}</span>`}</span>`;
  const gh = hasRepo
    ? `<a class="gh-card" href="${esc(SITE.githubUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open the ${esc(SITE.name)} repository on GitHub">${ghInner}</a>`
    : `<button type="button" class="gh-card" data-action="github-pending" aria-label="GitHub repository — coming soon">${ghInner}</button>`;
  return `
  <section class="dl-band" id="download" aria-labelledby="dl-title">
    <div class="dl-band__main">
      <div class="dl-band__copy">
        <p class="label">(02) — ${esc(DOWNLOAD.eyebrow)}</p>
        <h2 id="dl-title">${esc(DOWNLOAD.title)}</h2>
        <p>${esc(DOWNLOAD.body)}</p>
        <div class="dl-band__actions">
          ${dlBtn}
          <span class="dl-note"><i aria-hidden="true"></i>${dlNote}</span>
        </div>
      </div>
      ${gh}
    </div>
    <ol class="dl-steps" aria-label="How to run OKTN">
      ${DOWNLOAD.steps
        .map(
          (s) => `<li class="dl-step">
            <span class="dl-step__k">${esc(s.k)}</span>
            <div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div>
          </li>`
        )
        .join('')}
    </ol>
  </section>`;
}

/* ---- About me ------------------------------------------------------------ */
function aboutSection() {
  return `
  <section class="show show--about" id="about" aria-labelledby="about-title">
    <div class="show__head">
      <p class="label">(03) — ${esc(ABOUT.eyebrow)}</p>
      <h2 id="about-title">Built for the <em>shoot after</em> the shoot.</h2>
    </div>
    <div class="about__body">
      <div class="about__lead">
        <p class="about__lede">${esc(ABOUT.lede)}</p>
        <p class="about__sig"><span aria-hidden="true">—</span> The photographer behind ${esc(SITE.name)}</p>
      </div>
      <ol class="about__points">
        ${ABOUT.points
          .map(
            (pt) => `<li class="about__point">
              <span class="about__n" aria-hidden="true">${esc(pt.n)}</span>
              <div><h3>${esc(pt.title)}</h3><p>${esc(pt.body)}</p></div>
            </li>`
          )
          .join('')}
      </ol>
    </div>
  </section>`;
}

/* ---- Feedback ------------------------------------------------------------ */
function starBar(rating = 0) {
  const n = Math.round(Number(rating) || 0);
  return `<span class="fb-stars" role="img" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5]
    .map((i) => `<span class="fb-star${i <= n ? ' is-on' : ''}" aria-hidden="true">${icon('star')}</span>`)
    .join('')}</span>`;
}

function feedbackSection() {
  return `
  <section class="show show--feedback" id="feedback" aria-labelledby="fb-title">
    <div class="show__head">
      <p class="label">(04) — ${esc(FEEDBACK_INTRO.eyebrow)}</p>
      <h2 id="fb-title">${esc(FEEDBACK_INTRO.title)}</h2>
      <p class="show__lede">${esc(FEEDBACK_INTRO.body)}</p>
    </div>
    <div class="fb-grid">
      <form class="fb-form" id="fb-form" novalidate aria-labelledby="fb-form-title">
        <h3 class="fb-form__title" id="fb-form-title">Leave a rating <span>&amp; a comment</span></h3>
        <fieldset class="fb-rate">
          <legend class="label">Your rating</legend>
          <div class="fb-rate__row" role="radiogroup" aria-label="Rating from 1 to 5 stars">
            ${[1, 2, 3, 4, 5]
              .map(
                (n) => `<span class="fb-rate__opt">
                  <input type="radio" name="fb-rating" id="fb-r-${n}" value="${n}">
                  <label for="fb-r-${n}" title="${n} star${n === 1 ? '' : 's'}">${icon('star')}<span class="sr-only">${n} star${n === 1 ? '' : 's'}</span></label>
                </span>`
              )
              .join('')}
            <span class="fb-rate__hint" id="fb-rate-hint" aria-live="polite">Pick 1–5</span>
          </div>
        </fieldset>
        <div class="fb-form__pair">
          <div class="field">
            <label for="fb-name">Name <span>optional</span></label>
            <input id="fb-name" name="name" type="text" maxlength="40" autocomplete="name" placeholder="Anonymous">
          </div>
          <div class="field">
            <label for="fb-role">What you shoot <span>optional</span></label>
            <input id="fb-role" name="role" type="text" maxlength="40" placeholder="Weddings, street, portraits…">
          </div>
        </div>
        <div class="field">
          <label for="fb-comment">Your comment</label>
          <textarea id="fb-comment" name="comment" rows="4" maxlength="600" placeholder="What works, what doesn’t, what you’d want next…" required></textarea>
          <p class="fb-count"><span id="fb-count">0</span> / 600</p>
        </div>
        <div class="fb-form__foot">
          <button class="btn btn--ink" type="submit" id="fb-submit">${icon('send')}<span>Post feedback</span></button>
          <p class="fb-form__note">${SITE.feedbackEndpoint ? 'Posts to the feedback inbox and keeps a copy here.' : 'Early access demo: saved in this browser only.'}</p>
        </div>
      </form>
      <div class="fb-board" aria-labelledby="fb-board-title">
        <div class="fb-board__summary" id="fb-board-summary"></div>
        <h3 class="sr-only" id="fb-board-title">Recent feedback</h3>
        <ul class="fb-list" id="fb-list"></ul>
        ${(() => {
          const issue = repoIssuesUrl();
          return `<p class="fb-board__note">${issue
            ? `Board starts empty — no seeded quotes. What you post here saves in this browser only. To send it for real, <a href="${esc(issue)}" target="_blank" rel="noopener noreferrer">open an issue on GitHub ↗</a>`
            : 'Board starts empty — no seeded quotes. What you post here saves in this browser only.'}</p>`;
        })()}
      </div>
    </div>
  </section>`;
}

function feedbackEntryHTML(f) {
  const d = new Date(f.createdAt);
  const when = Number.isNaN(d.getTime()) ? '' : fmtDate(f.createdAt.slice(0, 10));
  return `<li class="fb-item" data-fb-id="${esc(f.id)}">
    <div class="fb-item__top">
      ${starBar(f.rating)}
      <button type="button" class="fb-item__del" data-del-fb="${esc(f.id)}" aria-label="Remove your feedback from ${esc(f.name || 'Anonymous')}">${icon('trash')}<span>Remove</span></button>
    </div>
    <p class="fb-item__text">“${esc(f.comment)}”</p>
    <p class="fb-item__by"><strong>${esc(f.name || 'Anonymous')}</strong>${f.role ? `<span> · ${esc(f.role)}</span>` : ''}${when ? `<time datetime="${esc(f.createdAt)}">${when}</time>` : ''}</p>
  </li>`;
}

function paintFeedback(root) {
  const list = root.querySelector('#fb-list');
  const summary = root.querySelector('#fb-board-summary');
  if (!list || !summary) return;
  const entries = store.getFeedback();
  const count = entries.length;
  const avg = count ? entries.reduce((s, f) => s + (Number(f.rating) || 0), 0) / count : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: entries.filter((f) => Math.round(Number(f.rating)) === n).length }));
  summary.innerHTML = `
    <div class="fb-score">
      <p class="fb-score__num">${count ? avg.toFixed(1) : '—'}<span>/5</span></p>
      <div>
        ${starBar(Math.round(avg))}
        <p class="fb-score__meta">${plural(count, 'rating')} &amp; comment${count === 1 ? '' : 's'}</p>
      </div>
    </div>
    <div class="fb-bars" aria-hidden="true">
      ${dist
        .map(
          (d) => `<span class="fb-bar"><span>${d.n}</span><span class="fb-bar__track"><span style="width:${count ? Math.round((d.c / count) * 100) : 0}%"></span></span></span>`
        )
        .join('')}
    </div>`;
  list.innerHTML = entries.length
    ? entries.map(feedbackEntryHTML).join('')
    : `<li class="fb-item fb-item--empty"><p class="fb-item__text">No comments yet — be the first to leave one.</p></li>`;
}

function wireFeedback(root) {
  const form = root.querySelector('#fb-form');
  if (!form) return;
  const countEl = form.querySelector('#fb-count');
  const textEl = form.querySelector('#fb-comment');
  const hintEl = form.querySelector('#fb-rate-hint');
  textEl?.addEventListener('input', () => {
    if (countEl) countEl.textContent = String(textEl.value.length);
  });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'fb-rating' && hintEl) {
      const v = Number(e.target.value);
      hintEl.textContent = `${v} / 5`;
    }
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ratingEl = form.querySelector('input[name="fb-rating"]:checked');
    const rating = ratingEl ? Number(ratingEl.value) : 0;
    const comment = (textEl?.value || '').trim();
    if (!rating) {
      toast('Pick a star rating first', 'error');
      form.querySelector('input[name="fb-rating"]')?.focus();
      return;
    }
    if (!comment) {
      toast('Write a short comment too', 'error');
      textEl?.focus();
      return;
    }
    const btn = form.querySelector('#fb-submit');
    if (btn) btn.disabled = true;
    try {
      const data = {
        name: (form.elements.name?.value || '').trim(),
        role: (form.elements.role?.value || '').trim(),
        rating,
        comment,
      };
      if (SITE.feedbackEndpoint) {
        const res = await fetch(SITE.feedbackEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...data, page: location.href, version: SITE.version }),
        });
        if (!res.ok) throw new Error(`Endpoint replied ${res.status}`);
      }
      await store.addFeedback(data);
      form.reset();
      if (countEl) countEl.textContent = '0';
      if (hintEl) hintEl.textContent = 'Pick 1–5';
      paintFeedback(root);
      toast(SITE.feedbackEndpoint ? 'Feedback posted — thank you.' : 'Feedback saved in this browser — thank you.', 'ok');
    } catch (err) {
      console.error('[OKTN] feedback failed', err);
      toast('Couldn’t save that feedback — try again', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

/* ---- Change log ---------------------------------------------------------- */
function changelogSection() {
  return `
  <section class="show show--log" id="changelog" aria-labelledby="log-title">
    <div class="show__head show__head--split">
      <div>
        <p class="label">(06) — Change log</p>
        <h2 id="log-title">What’s new in <em>${esc(SITE.fullName)}</em>.</h2>
      </div>
      <p class="log-now"><span>Current build</span><strong>v${esc(SITE.version)}</strong><span>${fmtDate(SITE.released)}</span></p>
    </div>
    <div class="log" id="log-list" aria-live="polite"><p class="log__loading">Loading release notes…</p></div>
  </section>`;
}

function entryLogHTML(entries) {
  return entries
    .map(
      (en, i) => `<details class="log-entry" ${i === 0 ? 'open' : ''}>
        <summary>
          <span class="log-entry__ver">v${esc(en.version)}</span>
          <span class="log-entry__name">${esc(en.title)}</span>
          <time class="log-entry__date" datetime="${esc(en.date)}">${fmtDate(en.date)}</time>
          <span class="log-entry__tog" aria-hidden="true">${icon('chevron-down')}</span>
        </summary>
        <ul class="log-entry__list">
          ${en.items.map((it) => `<li>${esc(it)}</li>`).join('')}
        </ul>
      </details>`
    )
    .join('');
}

/* ---- Album wall ---------------------------------------------------------- */
function sortList(list) {
  const dateDesc = (a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt;
  const dateAsc = (a, b) => (a.date || '').localeCompare(b.date || '') || a.createdAt - b.createdAt;
  const sorted = [...list];
  switch (gState.sort) {
    case 'oldest':
      return sorted.sort(dateAsc);
    case 'added':
      return sorted.sort((a, b) => b.createdAt - a.createdAt);
    case 'az':
      return sorted.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }));
    default:
      return sorted.sort(dateDesc);
  }
}

function visibleAlbums() {
  let list = publicAlbums();
  if (gState.cat !== 'All') list = list.filter((a) => a.category === gState.cat);
  const q = gState.q.trim().toLowerCase();
  if (q) {
    list = list.filter((a) =>
      [a.title, a.category, a.location, a.client, a.gear, a.note, a.date, fmtMonthYearLong(a.date)]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
  return sortList(list);
}

function tileHTML(album, index, span) {
  const cover = store.getCoverFrame(album);
  const count = store.getFrames(album.id).length;
  const src = cover ? store.thumbUrl(cover) : '';
  return `
  <a class="tile" href="#/album/${esc(album.id)}" style="--span:${span};--i:${index}"
     aria-label="${esc(album.title)} — ${esc(album.category)} shoot, ${fmtDate(album.date)}, ${plural(count, 'frame')}">
    <span class="tile__frame">
      ${src ? `<img src="${esc(src)}" alt="" loading="${index < 3 ? 'eager' : 'lazy'}" decoding="async">` : ''}
      <span class="tile__index" aria-hidden="true">${pad2(index + 1)}</span>
      <span class="tile__go" aria-hidden="true">${icon('arrow-up-right')}</span>
    </span>
    <span class="tile__meta">
      <span class="tile__top">
        <span class="tag-cat tag-cat--${slug(album.category)}">${esc(album.category)}</span>
        <span class="tile__date">${fmtDate(album.date)}</span>
      </span>
      <span class="tile__title"><span>${esc(album.title)}</span></span>
      <span class="tile__sub">
        <span class="tile__n">${pad2(count)} frames</span>
        ${album.location ? `<span class="sep" aria-hidden="true"></span><span class="loc">${esc(album.location)}</span>` : ''}
      </span>
    </span>
  </a>`;
}

function gridHTML(list) {
  let running = 0;
  const rows = buildRows(list, 'gallery');
  return `<div class="g-rows" role="list" aria-label="Published albums">
    ${rows
      .map(
        (row) => `<div class="g-row" data-kind="${row.kind}" role="presentation">
          ${row.cells.map(({ item, span }) => tileHTML(item, running++, span)).join('')}
        </div>`
      )
      .join('')}
  </div>`;
}

/* ---- Mount --------------------------------------------------------------- */
export function mountGallery(root, { focus = null } = {}) {
  const pubs = publicAlbums();
  const frameTotal = pubs.reduce((n, a) => n + store.getFrames(a.id).length, 0);
  const catsPresent = new Set(pubs.map((a) => a.category));
  if (gState.cat !== 'All' && !catsPresent.has(gState.cat)) gState.cat = 'All';

  root.innerHTML = `
  <div class="g-page">
    ${galleryHead('gallery', gState.to || 'gallery')}
    ${tickerHTML()}
    <main id="main">
      <section class="g-hero g-hero--about" aria-labelledby="g-title">
        <div class="g-hero__title">
          <p class="g-hero__kicker"><span>${SITE.name} · ${esc(SITE.fullName)}</span><span>Shoot archive</span><span>Early access demo</span></p>
          <h1 id="g-title"><span>Shoot.</span><span>Keep.</span><span>Show.</span></h1>
          <a class="sticker" href="#/?to=changelog" data-jump="changelog" aria-label="Read what’s new in version ${esc(SITE.version)}">
            <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="${BURST_PATH}"/></svg>
            <span class="sticker__text" aria-hidden="true">v${esc(SITE.version)}<br>${esc(SITE.versionName || 'Showcase').replace(/\s+/g, '<br>')}</span>
          </a>
        </div>
        <div class="g-hero__aside">
          <p class="label"><span>(01)</span><span>—</span><span>What this is</span></p>
          <p class="g-hero__lede">${esc(SITE.name)} is a local-first shoot archive for photographers. Bring a shoot in, cull the keepers, caption each frame and publish it to a paper-editorial Gallery that feels printed — not posted.</p>
          <div class="g-hero__actions">
            <a class="btn btn--ink" href="#/?to=download" data-jump="download">${icon('download')}<span>Get the app</span></a>
            <a class="arrow-link" href="#/?to=gallery" data-jump="gallery"><span>See the wall · ${plural(pubs.length, 'album')} · ${plural(frameTotal, 'frame')}</span>${icon('arrow-down')}</a>
          </div>
        </div>
      </section>

      ${downloadSection()}
      ${aboutSection()}
      ${feedbackSection()}

      <section class="wall" id="gallery" aria-labelledby="wall-title">
        <div class="wall__head">
          <div>
            <p class="label">(05) — On the wall</p>
            <h2 id="wall-title">Published shoots.</h2>
          </div>
          <p class="wall__note">Albums appear here the moment they’re published in Studio. Each one is a finished shoot — culled, captioned, framed the way it was seen.</p>
        </div>

        <div class="g-filter" aria-label="Filter and sort albums">
          <div class="chips" id="g-chips" role="group" aria-label="Filter by category"></div>
          <div class="g-filter__tools">
            <label class="search-box" for="g-search">
              ${icon('search')}
              <span class="sr-only">Search albums</span>
              <input id="g-search" type="search" placeholder="Search albums…" autocomplete="off" spellcheck="false" value="${esc(gState.q)}">
            </label>
            <span class="sort-select">
              <label class="sr-only" for="g-sort">Sort albums</label>
              <select id="g-sort">
                <option value="latest" ${gState.sort === 'latest' ? 'selected' : ''}>Sort: Latest shoot</option>
                <option value="oldest" ${gState.sort === 'oldest' ? 'selected' : ''}>Sort: Oldest shoot</option>
                <option value="added" ${gState.sort === 'added' ? 'selected' : ''}>Sort: Recently added</option>
                <option value="az" ${gState.sort === 'az' ? 'selected' : ''}>Sort: A–Z</option>
              </select>
              ${icon('chevron-down')}
            </span>
          </div>
        </div>
        <div id="g-results"></div>
      </section>

      ${changelogSection()}

      <section class="g-cta" aria-labelledby="g-cta-title">
        <h2 id="g-cta-title">Shot it.<br><em>Keep it.</em></h2>
        <div class="g-cta__side">
          <p>A new album takes about a minute. Drop the frames, write a caption, choose a layout, publish — it lands right here on the wall.</p>
          <a class="btn btn--acid" href="#/studio/new">${icon('upload')}<span>Start a new shoot</span></a>
        </div>
      </section>
    </main>

    ${galleryFooter()}
  </div>`;

  const chipsEl = $('#g-chips', root);
  const resultsEl = $('#g-results', root);
  const searchEl = $('#g-search', root);
  const sortEl = $('#g-sort', root);
  const headEl = $('#site-head', root);
  const navEl = $('#site-nav', root);
  const menuBtn = $('#site-menu-btn', root);
  const live = document.createElement('p');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  resultsEl.after(live);

  /* ---- Public nav: theme toggle lives in theme.js; menu + jump here -------- */
  function setMenu(open) {
    if (!headEl || !menuBtn) return;
    headEl.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuBtn.innerHTML = icon(open ? 'x' : 'menu');
  }
  function setActiveNav(to) {
    if (!navEl) return;
    navEl.querySelectorAll('a[data-jump]').forEach((a) => {
      if (a.dataset.jump === to) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  function jumpTo(to, { updateHash = true } = {}) {
    if (!to || to === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (updateHash) history.replaceState(null, '', '#/');
      setActiveNav('gallery');
      return;
    }
    const el = document.getElementById(to);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveNav(to);
    if (updateHash) history.replaceState(null, '', `#/?to=${to}`);
  }

  const onHeadClick = (e) => {
    const menu = e.target.closest('#site-menu-btn');
    if (menu) {
      setMenu(!headEl.classList.contains('is-open'));
      return;
    }
    const jump = e.target.closest('[data-jump]');
    if (jump) {
      e.preventDefault();
      setMenu(false);
      jumpTo(jump.dataset.jump);
      return;
    }
    if (e.target.closest('#site-nav a[href="#/studio"]')) setMenu(false);
    else if (!e.target.closest('#site-nav') && headEl.classList.contains('is-open')) setMenu(false);
  };
  headEl.addEventListener('click', onHeadClick);

  const onDocKey = (e) => {
    if (e.key === 'Escape' && headEl.classList.contains('is-open')) {
      setMenu(false);
      menuBtn?.focus();
    }
  };
  const onResize = () => {
    if (window.innerWidth > 1020) setMenu(false);
  };
  const onExternalJump = (e) => {
    const to = e.detail || 'top';
    if (to === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
    else document.getElementById(to)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveNav(to === 'top' ? 'gallery' : to);
  };
  document.addEventListener('oktn:jump', onExternalJump);
  document.addEventListener('keydown', onDocKey);
  window.addEventListener('resize', onResize);

  /* ---- Download / GitHub pending actions ---------------------------------- */
  const onPending = (e) => {
    const dl = e.target.closest('[data-action="download-pending"]');
    if (dl) {
      toast('Download links aren’t live yet — the GitHub repo is being set up. Check the Change log for launch notes.', 'ok', 4600);
      return;
    }
    const gh = e.target.closest('[data-action="github-pending"]');
    if (gh) {
      const txt = SITE.githubLabel || 'github.com/oktaneiastudios/OKTN-STUDIO';
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(`https://${txt.replace(/^https?:\/\//, '')}`).then(
          () => toast(`GitHub isn’t live yet — address copied: ${txt}`, 'ok'),
          () => toast('GitHub repo is being set up — check back soon.', 'ok', 4200)
        );
      } else {
        toast('GitHub repo is being set up — check back soon.', 'ok', 4200);
      }
    }
  };
  root.addEventListener('click', onPending);

  /* ---- Filters + wall ------------------------------------------------------ */
  function renderChips(focusCat = null) {
    const list = publicAlbums();
    const counts = new Map();
    list.forEach((a) => counts.set(a.category, (counts.get(a.category) || 0) + 1));
    const ordered = [...counts.keys()].sort((a, b) => {
      const ia = CATEGORIES.indexOf(a);
      const ib = CATEGORIES.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
    });
    chipsEl.innerHTML = [
      `<button type="button" class="chip-btn" data-cat="All" aria-pressed="${gState.cat === 'All'}">All<span class="chip-btn__n">${list.length}</span></button>`,
      ...ordered.map(
        (c) =>
          `<button type="button" class="chip-btn" data-cat="${esc(c)}" aria-pressed="${gState.cat === c}">${esc(c)}<span class="chip-btn__n">${counts.get(c)}</span></button>`
      ),
    ].join('');
    if (focusCat) chipsEl.querySelector(`[data-cat="${CSS.escape(focusCat)}"]`)?.focus();
  }

  function renderResults() {
    const total = publicAlbums();
    const list = visibleAlbums();
    const hasFilter = gState.cat !== 'All' || gState.q.trim() !== '';

    if (!total.length) {
      resultsEl.innerHTML = `
        <section class="g-empty" aria-labelledby="g-empty-title">
          <p class="label">Nothing on the wall yet</p>
          <h2 id="g-empty-title">The wall is empty.</h2>
          <p>${store.getSeedCount() ? 'Published albums appear here. Open Studio and publish a shoot — it shows up the moment you save.' : 'Your archive is empty too. Upload a shoot in Studio and publish it, or bring back the sample albums to see how a finished wall looks.'}</p>
          <div class="g-empty__actions">
            <a class="btn btn--ink" href="#/studio/new">${icon('upload')}<span>Upload frames</span></a>
            ${store.getSeedCount() === 0 ? `<button type="button" class="btn btn--line" data-action="restore-seed">${icon('sparkle')}<span>Restore samples</span></button>` : ''}
          </div>
        </section>`;
      live.textContent = 'No published albums yet.';
      return;
    }

    if (!list.length) {
      resultsEl.innerHTML = `
        <section class="g-empty" aria-labelledby="g-nomatch-title">
          <p class="label">No matches</p>
          <h2 id="g-nomatch-title">Nothing hangs here.</h2>
          <p>No published album matches ${gState.q.trim() ? `“${esc(gState.q.trim())}”` : 'that filter'}${gState.cat !== 'All' ? ` in ${esc(gState.cat)}` : ''}. Try another word, or clear the filters.</p>
          <div class="g-empty__actions">
            <button type="button" class="btn btn--ink" data-action="clear-filters">${icon('x')}<span>Clear filters</span></button>
          </div>
        </section>`;
      live.textContent = `No albums match. ${total.length} published in total.`;
      return;
    }

    resultsEl.innerHTML = gridHTML(list);
    const frameSum = list.reduce((n, a) => n + store.getFrames(a.id).length, 0);
    live.textContent = `Showing ${plural(list.length, 'album')} · ${plural(frameSum, 'frame')}${hasFilter ? ' (filtered)' : ''}.`;
  }

  function syncHash() {
    const params = new URLSearchParams();
    if (gState.cat !== 'All') params.set('cat', gState.cat);
    if (gState.q.trim()) params.set('q', gState.q.trim());
    if (gState.sort !== 'latest') params.set('sort', gState.sort);
    const qs = params.toString();
    history.replaceState(null, '', `#/${qs ? `?${qs}` : ''}`);
  }

  chipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    gState.cat = btn.dataset.cat;
    renderChips(gState.cat);
    renderResults();
    syncHash();
  });

  const onSearch = debounce(() => {
    gState.q = searchEl.value;
    renderResults();
    syncHash();
  }, 130);
  searchEl.addEventListener('input', onSearch);
  searchEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchEl.value) {
      e.preventDefault();
      searchEl.value = '';
      gState.q = '';
      renderResults();
      syncHash();
    }
  });
  sortEl.addEventListener('change', () => {
    gState.sort = sortEl.value;
    renderResults();
    syncHash();
  });

  resultsEl.addEventListener('click', async (e) => {
    const restore = e.target.closest('[data-action="restore-seed"]');
    if (restore) {
      restore.disabled = true;
      try {
        const added = await store.restoreSampleAlbums();
        root.innerHTML = '';
        mountGallery(root);
        toast(`Sample albums restored — ${plural(added.albums, 'album')}, ${plural(added.frames, 'frame')}`);
      } catch (err) {
        console.error('[OKTN] restore failed', err);
        restore.disabled = false;
        toast('Couldn’t restore the samples', 'error');
      }
      return;
    }
    const clear = e.target.closest('[data-action="clear-filters"]');
    if (clear) {
      gState.cat = 'All';
      gState.q = '';
      gState.sort = 'latest';
      if (searchEl) searchEl.value = '';
      if (sortEl) sortEl.value = 'latest';
      renderChips();
      renderResults();
      syncHash();
      searchEl?.focus();
    }
  });

  /* ---- Feedback + changelog ------------------------------------------------ */
  paintFeedback(root);
  wireFeedback(root);

  const fbList = root.querySelector('#fb-list');
  fbList?.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-del-fb]');
    if (!btn) return;
    const id = btn.dataset.delFb;
    const entry = store.getFeedback().find((f) => f.id === id);
    const ok = await confirmDialog({
      title: 'Remove your feedback?',
      body: 'This deletes the rating and comment saved in this browser. It can’t be undone.',
      confirmLabel: 'Remove feedback',
      danger: true,
    });
    if (!ok) return;
    try {
      await store.deleteFeedback(id);
      paintFeedback(root);
      toast(entry ? `Removed feedback from “${entry.name}”` : 'Feedback removed');
    } catch (err) {
      console.error('[OKTN] delete feedback failed', err);
      toast('Couldn’t remove that feedback', 'error');
    }
  });

  const logEl = root.querySelector('#log-list');
  loadChangelog().then((entries) => {
    if (!logEl?.isConnected) return;
    logEl.innerHTML = `<div class="log__entries">${entryLogHTML(entries)}</div>`;
  });

  /* ---- Initial paint ------------------------------------------------------- */
  renderChips();
  renderResults();
  if (focus?.type === 'search') {
    searchEl.focus();
    searchEl.setSelectionRange(searchEl.value.length, searchEl.value.length);
  } else if (focus?.type === 'tile' && focus.id) {
    const tile = Array.from(root.querySelectorAll('.tile')).find((t) => t.getAttribute('href') === `#/album/${focus.id}`);
    tile?.focus({ preventScroll: true });
  }

  // Deep-link to a section via #/?to=about (from the album page or a shared URL).
  if (gState.to) {
    const to = gState.to;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.getElementById(to);
      if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      setActiveNav(to);
    }));
  }

  return () => {
    headEl.removeEventListener('click', onHeadClick);
    root.removeEventListener('click', onPending);
    document.removeEventListener('oktn:jump', onExternalJump);
    document.removeEventListener('keydown', onDocKey);
    window.removeEventListener('resize', onResize);
  };
}
