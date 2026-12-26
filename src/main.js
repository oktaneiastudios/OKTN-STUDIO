// OKTN (Oktaneia) — router + app shell.
// Hash routes:
//   #/                     Gallery showcase + landing (what this is, download, wall, feedback, change log)
//   #/?to=section          Jump to a showcase section (gallery, download, about, feedback, changelog)
//   #/album/:id            Album page + full-screen presentation
//   #/studio               Studio overview
//   #/studio/albums        Studio album library
//   #/studio/new           Upload a shoot
//   #/studio/album/:id     Edit an album
//   #/studio/settings      Appearance settings (light/dark + presets)

import { store } from './lib/store.js';
import { confirmDialog } from './lib/ui.js';
import { icon } from './lib/util.js';
import { initTheme } from './lib/theme.js';
import { SITE } from './data/site-config.js';
import { mountGallery, applyGalleryParams } from './views/gallery.js';
import { mountAlbum } from './views/album.js';
import { mountStudio, mountStudioAlbums } from './views/studio.js';
import { mountEditor, editorIsDirty, editorMarkClean } from './views/editor.js';
import { mountSettings } from './views/settings.js';

const app = document.getElementById('app');
const themeMeta = document.querySelector('meta[name="theme-color"]');

const ROUTES = [
  { re: /^\/$/, name: 'gallery', mode: 'gallery' },
  { re: /^\/album\/([^/]+)$/, name: 'album', mode: 'gallery' },
  { re: /^\/studio\/?$/, name: 'studio', mode: 'studio' },
  { re: /^\/studio\/albums\/?$/, name: 'studio-albums', mode: 'studio' },
  { re: /^\/studio\/new\/?$/, name: 'studio-new', mode: 'studio' },
  { re: /^\/studio\/settings\/?$/, name: 'studio-settings', mode: 'studio' },
  { re: /^\/studio\/album\/([^/]+)$/, name: 'studio-edit', mode: 'studio' },
  { re: /^\/studio\/[^/]+\/?$/, name: 'studio-unknown', mode: 'studio' },
];

const TITLES = {
  gallery: `${SITE.name} (${SITE.fullName}) — Shoot archive for photographers`,
  album: `Album — ${SITE.name}`,
  studio: `Studio overview — ${SITE.name}`,
  'studio-albums': `All albums · Studio — ${SITE.name}`,
  'studio-new': `New shoot · Studio — ${SITE.name}`,
  'studio-settings': `Settings · Studio — ${SITE.name}`,
  'studio-edit': `Edit album · Studio — ${SITE.name}`,
  'studio-unknown': `Not found · Studio — ${SITE.name}`,
  notfound: `Not found — ${SITE.name}`,
};

let cleanup = null;
let current = null; // { hash, path, name }
let renderToken = 0;
let ignoreNextHash = false;
let galleryFocus = null; // { type: 'tile' | 'search', id? }
let savedGalleryScroll = 0;
let pendingGalleryRestore = null; // { scroll, id } — set when leaving the wall through a tile

function parseHash(hash = location.hash) {
  const raw = (hash || '').replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  return { path: path || '/', params: new URLSearchParams(qs) };
}

function applyMode(mode) {
  const root = document.documentElement;
  if (root.dataset.mode !== mode) root.dataset.mode = mode;
  // Theme colour is owned by theme.js; keep it in step when the room changes.
  if (themeMeta) {
    const paper = getComputedStyle(root).getPropertyValue(mode === 'studio' ? '--s-bg' : '--paper').trim();
    if (paper) themeMeta.setAttribute('content', paper);
  }
}

function renderNotFound(mode, inStudio = false) {
  if (inStudio) {
    app.innerHTML = `
      <main id="main" class="s-notfound">
        <p class="s-eyebrow">404 · Studio</p>
        <h1 class="s-title">That page isn’t in the archive.</h1>
        <p class="s-sub">The address may be old. Head back to the overview, or open the library.</p>
        <div class="s-page-head__actions" style="margin-top:22px">
          <a class="sbtn sbtn--em" href="#/studio">${icon('arrow-left')}<span>Studio overview</span></a>
          <a class="sbtn sbtn--ghost" href="#/studio/albums">${icon('albums')}<span>All albums</span></a>
        </div>
      </main>`;
    return;
  }
  applyMode('gallery');
  app.innerHTML = `
    <main id="main" class="g-page">
      <section class="g-empty" aria-labelledby="nf-title" style="min-height:70vh;justify-content:center">
        <p class="label">404</p>
        <h2 id="nf-title">This page slipped out of the archive.</h2>
        <p>The address may be old. The Gallery wall and Studio are both right where you left them.</p>
        <div class="g-empty__actions">
          <a class="btn btn--ink" href="#/">${icon('arrow-left')}<span>Back to the gallery</span></a>
          <a class="btn btn--line" href="#/studio">${icon('sliders')}<span>Open Studio</span></a>
        </div>
      </section>
    </main>`;
}

function renderRoute(path, params, { keepScroll = false, transition = true, hash = location.hash } = {}) {
  const token = ++renderToken;
  const match = ROUTES.map((r) => ({ r, m: r.re.exec(path) })).find((x) => x.m);
  const prevMode = document.documentElement.dataset.mode || 'gallery';

  const nextName = match ? match.r.name : 'notfound';
  // Remember where the visitor was on the gallery wall so "back" feels like back.
  if (current?.name === 'gallery' && nextName !== 'gallery') {
    savedGalleryScroll = window.scrollY;
    if (galleryFocus?.type === 'tile') pendingGalleryRestore = { scroll: savedGalleryScroll, id: galleryFocus.id };
  }
  if (nextName !== 'gallery' && nextName !== 'album' && nextName !== 'notfound') pendingGalleryRestore = null;
  const restore = nextName === 'gallery' ? pendingGalleryRestore : null;
  const focusAtPaint = galleryFocus;
  galleryFocus = null;

  // Tear down the previous view first.
  if (cleanup) {
    try {
      cleanup();
    } catch (err) {
      console.warn('[OKTN] cleanup failed', err);
    }
    cleanup = null;
  }

  if (!match) {
    applyMode('gallery');
    document.title = TITLES.notfound;
    renderNotFound('gallery');
    current = { hash, path, name: 'notfound' };
    if (!keepScroll) window.scrollTo(0, 0);
    return;
  }

  const { r, m } = match;
  const mode = r.mode;
  applyMode(mode);

  const ctx = {
    navigate(hashTo) {
      if (!hashTo) return;
      if (location.hash === hashTo || (!location.hash && hashTo === '#/')) {
        renderRoute(parseHash(hashTo).path, parseHash(hashTo).params, { keepScroll: false, hash: hashTo });
      } else {
        location.hash = hashTo;
      }
    },
    refresh({ keepScroll: keep = false } = {}) {
      renderRoute(path, params, { keepScroll: keep, transition: false, hash });
    },
  };

  let title = TITLES[r.name] || TITLES.notfound;

  const paint = () => {
    if (token !== renderToken) return;
    app.innerHTML = '';
    let result = null;
    switch (r.name) {
      case 'gallery':
        applyGalleryParams(params);
        pendingGalleryRestore = null;
        result = mountGallery(app, { focus: restore ? { type: 'tile', id: restore.id } : focusAtPaint });
        break;
      case 'album': {
        const id = decodeURIComponent(m[1]);
        const album = store.getAlbum(id);
        if (album) title = `${album.title} — ${SITE.name}`;
        result = mountAlbum(app, id);
        break;
      }
      case 'studio':
        result = mountStudio(app, params, ctx);
        break;
      case 'studio-albums':
        result = mountStudioAlbums(app, params, ctx);
        break;
      case 'studio-new':
        result = mountEditor(app, {}, ctx);
        break;
      case 'studio-settings':
        result = mountSettings(app, params, ctx);
        break;
      case 'studio-edit': {
        const id = decodeURIComponent(m[1]);
        const album = store.getAlbum(id);
        if (album) title = `Edit ${album.title} — ${SITE.name}`;
        result = mountEditor(app, { id }, ctx);
        break;
      }
      case 'studio-unknown':
        renderNotFound('studio', true);
        result = null;
        break;
      default:
        renderNotFound('gallery');
    }
    cleanup = typeof result === 'function' ? result : null;
    current = { hash, path, name: r.name };
    document.title = title;
    if (r.name === 'gallery' && restore && !keepScroll) {
      requestAnimationFrame(() => window.scrollTo(0, restore.scroll));
    } else if (!keepScroll) {
      window.scrollTo(0, 0);
    }
  };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const modeChanged = prevMode !== mode;

  if (transition && typeof document.startViewTransition === 'function' && !reduced) {
    document.documentElement.classList.toggle('vt-room', modeChanged);
    let vt;
    try {
      vt = document.startViewTransition(paint);
    } catch {
      document.documentElement.classList.remove('vt-room');
      paint();
      return;
    }
    vt.finished
      .catch(() => {})
      .finally(() => document.documentElement.classList.remove('vt-room'));
  } else {
    paint();
  }
}

async function onHashChange() {
  if (ignoreNextHash) {
    ignoreNextHash = false;
    return;
  }
  const { path, params } = parseHash();
  const target = location.hash || '#/';

  // Already on the Gallery: a section jump (or plain #/) should scroll, not re-render.
  if (current?.name === 'gallery' && path === '/') {
    const keys = [...params.keys()];
    const to = params.get('to');
    if ((to && keys.length === 1) || keys.length === 0) {
      window.dispatchEvent(new CustomEvent('oktn:jump', { detail: to || 'top' }));
      history.replaceState(null, '', '#/');
      return;
    }
  }

  // Leaving an editor with unsaved work needs a confirmation first.
  if (current && (current.name === 'studio-new' || current.name === 'studio-edit') && target !== current.hash) {
    if (editorIsDirty()) {
      const ok = await confirmDialog({
        title: 'Discard unsaved changes?',
        body: current.name === 'studio-new'
          ? 'This new shoot hasn’t been saved yet. Leaving now drops its frames and details.'
          : 'Your edits to this album haven’t been saved. They’ll be lost if you leave now.',
        confirmLabel: 'Discard & leave',
        cancelLabel: 'Keep editing',
        danger: true,
      });
      if (!ok) {
        ignoreNextHash = true;
        history.replaceState(null, '', current.hash);
        // history.replaceState doesn’t fire hashchange; nothing else to undo.
        ignoreNextHash = false;
        return;
      }
      editorMarkClean();
    }
  }
  renderRoute(path, params, { hash: target });
}

/* ---- Boot ------------------------------------------------------------------ */
async function boot() {
  initTheme();
  await store.init();
  // Capture gallery scroll + clicked tile so "back" feels like back.
  document.addEventListener('click', (e) => {
    const tile = e.target.closest?.('.tile');
    if (tile) {
      const href = tile.getAttribute('href') || '';
      const m = /^#\/album\/(.+)$/.exec(href);
      if (m) galleryFocus = { type: 'tile', id: decodeURIComponent(m[1]) };
    }
  });
  window.addEventListener('hashchange', onHashChange);
  const initial = parseHash();
  renderRoute(initial.path, initial.params, { transition: false, hash: location.hash || '#/' });
  if (!location.hash) history.replaceState(null, '', '#/');

  if (!store.isPersistent()) {
    const { toast } = await import('./lib/ui.js');
    toast('Private browsing? Albums will last for this session only.', 'error', 6000);
  }
}

boot().catch((err) => {
  console.error('[OKTN] failed to start', err);
  app.innerHTML = `<main id="main" class="g-page"><section class="g-empty" style="min-height:70vh;justify-content:center">
    <p class="label">Startup error</p>
    <h2>${SITE.name} couldn’t start.</h2>
    <p>Something went wrong while opening the local archive. Reload the page — your saved albums are untouched.</p>
    <div class="g-empty__actions"><a class="btn btn--ink" href="#/">Reload</a></div>
  </section></main>`;
});
