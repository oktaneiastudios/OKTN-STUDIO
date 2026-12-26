// OKTN — Album page: the four frame layouts + full-screen presentation.

import { store } from '../lib/store.js';
import {
  $, $$, esc, icon, pad2, clamp, fmtDate, fmtMonthYearLong, plural, layoutName, toggleFullscreen,
} from '../lib/util.js';
import { galleryHead, galleryFooter, publicAlbums } from './gallery.js';
import { buildRows } from '../lib/rows.js';
import { toast } from '../lib/ui.js';

const RATIO_LABEL = (w = 3, h = 2) => {
  const r = w / h;
  if (r > 1.75) return 'Panorama';
  if (r > 1.18) return 'Landscape';
  if (r > 0.86) return 'Square-ish';
  return 'Portrait';
};

/* ---- Layout builders ---------------------------------------------------- */
function frameButton(frame, index, album) {
  const src = store.thumbUrl(frame);
  const ratio = frame.width && frame.height ? (frame.width / frame.height).toFixed(4) : '1.5';
  const alt = frame.caption || frame.name || `Frame ${pad2(index + 1)} from ${album.title}`;
  return `<button type="button" class="frame__btn" data-index="${index}" aria-label="Open frame ${pad2(index + 1)} full screen">
      <img src="${esc(src)}" alt="${esc(alt)}" loading="${index < 8 ? 'eager' : 'lazy'}" decoding="async" style="aspect-ratio:${ratio}">
      <span class="frame__num" aria-hidden="true">${pad2(index + 1)}</span>
      <span class="frame__hover" aria-hidden="true">${icon('expand')}<span>View</span></span>
    </button>`;
}

function captionRow(frame, index) {
  const caption = String(frame.caption || '').trim();
  const label = caption || String(frame.name || '').trim() || 'Untitled frame';
  return `<figcaption class="frame__cap${caption ? '' : ' is-meta'}"><b>${pad2(index + 1)}</b><span>${esc(label)}</span></figcaption>`;
}

function layoutContact(frames, album) {
  return `<div class="layout-contact">${frames
    .map(
      (f, i) => `<figure class="frame" style="--i:${i}">
        ${frameButton(f, i, album)}
        ${captionRow(f, i)}
      </figure>`
    )
    .join('')}</div>`;
}

function layoutMosaic(frames, album) {
  const rows = buildRows(
    frames.map((f, i) => ({ f, i })),
    'mosaic'
  );
  return `<div class="layout-mosaic">${rows
    .map(
      (row) => `<div class="m-row" data-kind="${row.kind}">
        ${row.cells
          .map(
            ({ item, span }) => `<figure class="frame" style="--span:${span};--i:${item.i}" ${row.kind === 'solo' ? 'data-solo="true"' : ''}>
              ${frameButton(item.f, item.i, album)}
              ${captionRow(item.f, item.i)}
            </figure>`
          )
          .join('')}
      </div>`
    )
    .join('')}</div>`;
}

function layoutFeature(frames, album) {
  const items = frames.map((f, i) => ({ f, i }));
  const rows = [];
  if (items.length <= 4) {
    items.forEach((it) => rows.push({ kind: 'full', cells: [{ ...it, span: 12 }] }));
  } else {
    rows.push({ kind: 'full', cells: [{ ...items[0], span: 12 }] });
    let i = 1;
    let pairCount = 0;
    while (i < items.length) {
      const remaining = items.length - i;
      if (remaining === 1) {
        rows.push({ kind: 'full', cells: [{ ...items[i], span: 12 }] });
        i += 1;
      } else if (remaining === 3) {
        rows.push({ kind: 'full', cells: [{ ...items[i], span: 12 }] });
        i += 1;
      } else {
        const spans = pairCount % 2 === 0 ? [7, 5] : [5, 7];
        rows.push({ kind: 'pair', cells: [{ ...items[i], span: spans[0] }, { ...items[i + 1], span: spans[1] }] });
        i += 2;
        pairCount += 1;
      }
    }
  }
  return `<div class="layout-feature">${rows
    .map(
      (row) => `<div class="f-row" data-kind="${row.kind}">
        ${row.cells
          .map(
            ({ f, i, span }) => `<figure class="frame" style="--span:${span};--i:${i}">
              ${frameButton(f, i, album)}
              ${captionRow(f, i)}
            </figure>`
          )
          .join('')}
      </div>`
    )
    .join('')}</div>`;
}

function layoutEditorial(frames, album) {
  return `<div class="layout-editorial">${frames
    .map((f, i) => {
      const side = i % 2 === 0 ? 'left' : 'right';
      const dims = f.width && f.height ? `${String(f.width).padStart(4, '0')} × ${String(f.height).padStart(4, '0')}` : '—';
      const caption = String(f.caption || '').trim();
      const story = String(f.story || '').trim();
      return `<article class="ed-row" data-side="${side}" style="--i:${i}" aria-label="Frame ${pad2(i + 1)}">
        <figure class="frame">
          <div class="ed-stage">${frameButton(f, i, album)}</div>
        </figure>
        <div class="ed-aside">
          <span class="ed-aside__num" aria-hidden="true">${pad2(i + 1)}</span>
          <span class="ed-aside__rule" aria-hidden="true"></span>
          <span class="ed-aside__name">${esc(f.name || 'Frame')}<br>${RATIO_LABEL(f.width, f.height)} · ${dims}</span>
          ${caption ? `<p class="ed-aside__cap">${esc(caption)}</p>` : ''}
          ${story ? `<p class="ed-aside__story">${esc(story)}</p>` : ''}
        </div>
        ${story ? `<div class="ed-story"><span class="ed-story__label">Story · ${pad2(i + 1)}</span><p class="ed-story__body">${esc(story)}</p></div>` : ''}
      </article>`;
    })
    .join('')}</div>`;
}

const LAYOUT_BUILDERS = {
  contact: layoutContact,
  mosaic: layoutMosaic,
  feature: layoutFeature,
  editorial: layoutEditorial,
};

/* ---- Next album ---------------------------------------------------------- */
function nextAlbumFor(album) {
  const list = publicAlbums().sort(
    (a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt
  );
  if (list.length < 2) return null;
  const i = list.findIndex((a) => a.id === album.id);
  if (i < 0) return null;
  return list[(i + 1) % list.length];
}

function nextHTML(album) {
  const next = nextAlbumFor(album);
  const cover = next ? store.getCoverFrame(next) : null;
  return `<nav class="album-next" aria-label="Album navigation">
    <div class="album-next__label">
      <a href="#/">${icon('arrow-left')} Back to the gallery</a>
      <span>${next ? 'Next on the wall' : 'That’s the only album on the wall so far'}</span>
    </div>
    ${
      next
        ? `<a class="album-next__link" href="#/album/${next.id}" aria-label="Next album: ${esc(next.title)}">
            ${cover ? `<img class="album-next__thumb" src="${esc(store.thumbUrl(cover))}" alt="" decoding="async">` : ''}
            <span class="album-next__title">${esc(next.title)}</span>
            ${icon('arrow-right')}
          </a>`
        : ''
    }
  </nav>`;
}

/* ---- Lightbox ------------------------------------------------------------ */
function createLightbox(frames, album) {
  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.tabIndex = -1;
  dlg.setAttribute('aria-label', `${album.title} — presentation`);
  dlg.innerHTML = `
    <div class="lb__top">
      <div class="lb__id">
        <span class="lb__title">${esc(album.title)}</span>
        <span class="lb__count" aria-live="polite"></span>
      </div>
      <div class="lb__top-actions">
        <button type="button" class="lb__close" data-lb="fs" aria-label="Toggle fullscreen">${icon('expand')}<span>Fullscreen</span></button>
        <button type="button" class="lb__close" data-lb="close" aria-label="Close presentation">${icon('x')}<span>Close</span></button>
      </div>
    </div>
    <div class="lb__stage">
      <button type="button" class="lb-nav lb-nav--prev" data-lb="prev" aria-label="Previous frame">${icon('chevron-left')}</button>
      <img class="lb__img" alt="" draggable="false">
      <button type="button" class="lb-nav lb-nav--next" data-lb="next" aria-label="Next frame">${icon('chevron-right')}</button>
    </div>
    <div class="lb__bottom">
      <span class="lb__cap"></span>
      <span class="lb__hint">← → move · F fullscreen · Esc close</span>
    </div>`;

  const img = $('.lb__img', dlg);
  const countEl = $('.lb__count', dlg);
  const capEl = $('.lb__cap', dlg);
  const prevBtn = $('[data-lb="prev"]', dlg);
  const nextBtn = $('[data-lb="next"]', dlg);
  const multi = frames.length > 1;
  prevBtn.hidden = !multi;
  nextBtn.hidden = !multi;

  let idx = 0;
  let token = 0;
  let closing = false;
  let idleTimer = 0;
  const preloaded = new Map();

  function preload(i) {
    if (!multi) return;
    const f = frames[(i + frames.length) % frames.length];
    const url = store.fullUrl(f);
    if (!url || preloaded.has(url)) return;
    const im = new Image();
    im.decoding = 'async';
    im.src = url;
    preloaded.set(url, im);
  }

  function show(i, dir = 0) {
    idx = (i + frames.length) % frames.length;
    const f = frames[idx];
    const url = store.fullUrl(f);
    const mine = ++token;
    countEl.textContent = `${pad2(idx + 1)} / ${pad2(frames.length)}`;
    capEl.textContent = f.caption || f.name || 'Untitled frame';
    const reveal = () => {
      if (mine !== token || closing) return;
      img.src = url;
      img.alt = f.caption || f.name || `Frame ${pad2(idx + 1)} from ${album.title}`;
      img.style.setProperty('--dx', dir ? `${dir * 34}px` : '0px');
      img.classList.remove('is-swap');
      void img.offsetWidth;
      img.classList.add('is-swap');
    };
    const pre = new Image();
    pre.onload = reveal;
    pre.onerror = reveal;
    pre.src = url;
    preload(idx + 1);
    preload(idx - 1);
  }

  const go = (delta) => show(idx + delta, delta > 0 ? 1 : -1);

  function wake() {
    dlg.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (!closing && !dlg.matches(':hover')) dlg.classList.add('is-idle');
    }, 2600);
  }

  function onKey(e) {
    if (closing) return;
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        close();
        break;
      case 'ArrowRight':
        e.preventDefault();
        go(1);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        go(-1);
        break;
      case ' ':
        e.preventDefault();
        go(e.shiftKey ? -1 : 1);
        break;
      case 'Home':
        e.preventDefault();
        show(0);
        break;
      case 'End':
        e.preventDefault();
        show(frames.length - 1);
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        toggleFullscreen();
        break;
      default:
        break;
    }
  }

  function finish() {
    document.removeEventListener('keydown', onKey, true);
    clearTimeout(idleTimer);
    document.documentElement.classList.remove('lb-open');
    dlg.remove();
  }

  function close() {
    if (closing) return;
    closing = true;
    dlg.classList.add('is-closing');
    setTimeout(() => {
      if (dlg.open) dlg.close();
      finish();
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    }, 170);
  }

  dlg.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lb]');
    if (btn) {
      const act = btn.dataset.lb;
      if (act === 'close') close();
      else if (act === 'prev') go(-1);
      else if (act === 'next') go(1);
      else if (act === 'fs') toggleFullscreen();
      return;
    }
    if (e.target === img || e.target.classList.contains('lb__stage')) {
      if (multi) go(1);
    }
  });

  dlg.addEventListener('pointermove', wake, { passive: true });
  dlg.addEventListener('pointerdown', wake, { passive: true });
  dlg.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  dlg.addEventListener('close', finish);

  /* Swipe */
  let sx = 0;
  let sy = 0;
  let tracking = false;
  const stage = $('.lb__stage', dlg);
  stage.addEventListener('pointerdown', (e) => {
    tracking = true;
    sx = e.clientX;
    sy = e.clientY;
  });
  stage.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => {
    tracking = false;
  });

  const api = {
    open(startIndex = 0) {
      closing = false;
      dlg.classList.remove('is-closing', 'is-idle');
      document.body.appendChild(dlg);
      document.documentElement.classList.add('lb-open');
      dlg.showModal();
      dlg.focus({ preventScroll: true });
      document.addEventListener('keydown', onKey, true);
      wake();
      show(clamp(startIndex, 0, frames.length - 1));
      return () => {
        if (dlg.open) {
          dlg.close();
          finish();
        }
      };
    },
  };
  return api;
}

/* ---- Notices ------------------------------------------------------------- */
function noticePage({ label, title, body, actions }) {
  return `<div class="g-page">
    ${galleryHead('album')}
    <main id="main">
      <section class="g-empty" aria-labelledby="n-title">
        <p class="label">${esc(label)}</p>
        <h2 id="n-title">${esc(title)}</h2>
        <p>${esc(body)}</p>
        <div class="g-empty__actions">${actions}</div>
      </section>
    </main>
    ${galleryFooter()}
  </div>`;
}

/* ---- Mount --------------------------------------------------------------- */
export function mountAlbum(root, id) {
  const album = store.getAlbum(id);
  if (!album) {
    root.innerHTML = noticePage({
      label: 'Album not found',
      title: 'This album isn’t here.',
      body: 'The link may be old, or the album was deleted from Studio. The rest of the wall is still up.',
      actions: `<a class="btn btn--ink" href="#/">${icon('arrow-left')}<span>Back to the gallery</span></a>
        <a class="btn btn--line" href="#/studio/albums">${icon('albums')}<span>Open Studio albums</span></a>`,
    });
    return () => {};
  }

  if (album.status !== 'published') {
    root.innerHTML = noticePage({
      label: `Draft · ${album.category}`,
      title: 'Still in the darkroom.',
      body: `“${album.title}” is saved as a draft, so it isn’t on the wall yet. Open it in Studio and publish when it’s ready.`,
      actions: `<a class="btn btn--ink" href="#/studio/album/${esc(album.id)}">${icon('pencil')}<span>Open in Studio</span></a>
        <a class="btn btn--line" href="#/">${icon('arrow-left')}<span>Back to the gallery</span></a>`,
    });
    return () => {};
  }

  const frames = store.getFrames(album.id);
  const builder = LAYOUT_BUILDERS[album.layout] || layoutContact;
  const title = album.title || 'Untitled shoot';

  const meta = [
    ['Category', album.category || '—'],
    ['Shoot date', fmtDate(album.date)],
    ['Location', album.location || '—'],
    ['Client', album.client || '—'],
    ['Gear', album.gear || '—'],
    ['Frames', `${pad2(frames.length)} · ${layoutName(album.layout)} layout`],
  ];

  root.innerHTML = `
  <div class="g-page album-page">
    ${galleryHead('album')}
    <main id="main">
      <header class="album-head">
        <div class="album-head__lead">
          <p class="label">
            <a class="label__back" href="#/">${icon('arrow-left')}<span>All shoots</span></a>
            <span aria-hidden="true">/</span>
            <span>${esc(album.category)}</span>
            <span aria-hidden="true">/</span>
            <span>${esc(fmtMonthYearLong(album.date))}</span>
          </p>
          <h1 class="album-title">${esc(title)}</h1>
          ${album.note ? `<p class="album-note">${esc(album.note)}</p>` : ''}
        </div>
        <div class="album-head__side">
          <dl class="album-meta">
            ${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
          </dl>
          <div class="album-actions">
            <button type="button" class="btn btn--acid" data-action="present">${icon('expand')}<span>Present</span></button>
            <button type="button" class="btn btn--line" data-action="copy-link">${icon('eye')}<span>Copy link</span></button>
            <a class="btn btn--line" href="#/studio/album/${esc(album.id)}">${icon('pencil')}<span>Edit in Studio</span></a>
          </div>
        </div>
      </header>

      <div class="frames-head">
        <span><strong>${pad2(frames.length)}</strong> ${frames.length === 1 ? 'frame' : 'frames'}</span>
        <span>${esc(layoutName(album.layout))} layout</span>
        <span>Shot ${fmtDate(album.date)}</span>
      </div>

      <section class="frames" aria-label="Frames">
        ${
          frames.length
            ? builder(frames, { ...album, title })
            : `<div class="g-empty" style="border:0;padding-left:0;padding-right:0">
                <h2 style="font-size:clamp(2rem,4.4vw,3.6rem)">No frames in this album.</h2>
                <p>It’s published but empty. Add some photos in Studio and they’ll hang here.</p>
                <div class="g-empty__actions"><a class="btn btn--ink" href="#/studio/album/${esc(album.id)}">${icon('pencil')}<span>Edit in Studio</span></a></div>
              </div>`
        }
      </section>
    </main>
    ${nextHTML(album)}
    ${galleryFooter()}
  </div>`;

  let closeLightbox = null;
  let lightbox = null;

  function openAt(index) {
    if (!frames.length) return;
    closeLightbox?.();
    lightbox = lightbox || createLightbox(frames, { ...album, title });
    closeLightbox = lightbox.open(index);
  }

  root.querySelector('main').addEventListener('click', async (e) => {
    const frameBtn = e.target.closest('.frame__btn');
    if (frameBtn) {
      openAt(Number(frameBtn.dataset.index) || 0);
      return;
    }
    const act = e.target.closest('[data-action]')?.dataset.action;
    if (act === 'present') openAt(0);
    else if (act === 'copy-link') {
      try {
        await navigator.clipboard.writeText(location.href);
        toast('Album link copied');
      } catch {
        toast('Couldn’t reach the clipboard — copy the address bar instead', 'error');
      }
    }
  });

  return () => {
    closeLightbox?.();
    lightbox = null;
    closeLightbox = null;
  };
}
