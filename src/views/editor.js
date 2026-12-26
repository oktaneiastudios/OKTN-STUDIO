// OKTN — Album editor: upload frames, caption them, set details, choose a layout, publish.
// Used for both "New shoot" (#/studio/new) and "Edit album" (#/studio/album/:id).

import { store } from '../lib/store.js';
import {
  $, esc, icon, pad2, clamp, fmtDate, fmtBytes, todayISO, plural, LAYOUTS, CATEGORIES,
} from '../lib/util.js';
import { readExifFromFile, describeGear } from '../lib/exif.js';
import { prepareUpload, filterImageFiles, MAX_UPLOAD_MB } from '../lib/image.js';
import { studioSidebar, studioTopbar, wireStudioChrome } from './studio-chrome.js';
import { CAT_TONE } from './studio.js';
import { toast, confirmDialog } from '../lib/ui.js';

const layoutHint = (id) => LAYOUTS.find((l) => l.id === id)?.hint || '';

let activeState = null;

/** True while the mounted editor holds unsaved changes (router + unload guard). */
export function editorIsDirty() {
  return Boolean(activeState?.dirty);
}
/** Let the router dismiss the guard after the user confirmed leaving. */
export function editorMarkClean() {
  if (activeState) activeState.dirty = false;
}

/* ---- Small builders ------------------------------------------------------ */
function mockHTML(layout, refs, thumbFor) {
  const cell = (i) => {
    const th = refs[i] ? thumbFor(refs[i]) : '';
    return `<span class="mock__cell">${th ? `<img src="${esc(th)}" alt="">` : ''}</span>`;
  };
  switch (layout) {
    case 'contact':
      return `<div class="mock mock--contact">${[0, 1, 2, 3, 4, 5].map(cell).join('')}</div>`;
    case 'feature':
      return `<div class="mock mock--feature">${cell(0)}<div class="mock__row" style="grid-template-columns:1.45fr 1fr">${cell(1)}${cell(2)}</div></div>`;
    case 'editorial':
      return `<div class="mock mock--editorial"><div class="mock__ed">${cell(0)}<span class="mock__edaside"><i></i><i></i><i></i><i></i></span></div>${cell(1)}</div>`;
    case 'mosaic':
    default:
      return `<div class="mock mock--mosaic"><div class="mock__row" style="grid-template-columns:2fr 1fr">${cell(0)}${cell(1)}</div><div class="mock__row" style="grid-template-columns:1fr 1fr 1fr">${cell(2)}${cell(3)}${cell(4)}</div></div>`;
  }
}

function titleFromFilename(name = '') {
  const base = name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (base.length < 3) return '';
  if (/^(img|dsc|dscf|dscn|pxl|photo|image|screenshot|untitled|sam|gopr|dji|mvimg|received)[\s\d-]*$/i.test(base)) return '';
  if (/^\d+$/.test(base)) return '';
  if (base.length > 48) return base.slice(0, 48).trim();
  return base;
}

function hasFiles(e) {
  return Boolean(e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files'));
}

async function collectFromEntries(entries) {
  const out = [];
  const readAll = async (reader) => {
    const all = [];
    for (;;) {
      const batch = await new Promise((res, rej) => reader.readEntries(res, rej));
      if (!batch.length) break;
      all.push(...batch);
    }
    return all;
  };
  const walk = async (entry, depth) => {
    if (!entry) return;
    if (entry.isFile) {
      try {
        out.push(await new Promise((res, rej) => entry.file(res, rej)));
      } catch {
        /* unreadable entry — skip */
      }
    } else if (entry.isDirectory && depth < 6) {
      try {
        const children = await readAll(entry.createReader());
        for (const child of children) await walk(child, depth + 1);
      } catch {
        /* unreadable directory — skip */
      }
    }
  };
  for (const e of entries) await walk(e, 0);
  return out;
}

/* ---- Mount --------------------------------------------------------------- */
export function mountEditor(root, { id } = {}, ctx) {
  const editing = Boolean(id);
  const album = editing ? store.getAlbum(id) : null;

  if (editing && !album) {
    root.innerHTML = `
      <div class="s-shell">
        ${studioSidebar('albums')}
        <div class="s-frame">
          ${studioTopbar('Edit album')}
          <main class="s-main" id="main">
            <div class="s-card s-empty s-empty--card">
              <span class="s-empty__ico">${icon('search')}</span>
              <h3>That album isn’t in the archive.</h3>
              <p>It may have been deleted. Pick another album from the library, or start a new shoot.</p>
              <div class="s-empty__actions">
                <a class="sbtn sbtn--em" href="#/studio/albums">${icon('albums')}<span>All albums</span></a>
                <a class="sbtn sbtn--ghost" href="#/studio/new">${icon('plus')}<span>New shoot</span></a>
              </div>
            </div>
          </main>
        </div>
      </div>`;
    return wireStudioChrome(root);
  }

  const existingFrames = album ? store.getFrames(album.id) : [];
  const state = {
    albumId: album?.id || null,
    isNew: !album,
    originalStatus: album?.status || 'draft',
    originalIds: existingFrames.map((f) => f.id),
    existing: new Map(existingFrames.map((f) => [f.id, f])),
    pending: new Map(),
    copy: new Map(),
    order: existingFrames.map((f) => f.id),
    coverRef: album?.coverFrameId && existingFrames.some((f) => f.id === album.coverFrameId) ? album.coverFrameId : existingFrames[0]?.id || null,
    fields: {
      title: album?.title || '',
      category: album?.category || 'Editorial',
      date: album?.date || todayISO(),
      location: album?.location || '',
      client: album?.client || '',
      gear: album?.gear || '',
      layout: album?.layout || 'mosaic',
      note: album?.note || '',
      published: album ? album.status === 'published' : true,
    },
    auto: { title: !album, date: !album || !album.date, gear: !album || !album.gear },
    dirty: false,
    busy: false,
    saving: false,
    orderOpen: editing && existingFrames.length > 1,
  };
  activeState = state;

  const copyFor = (ref) => {
    if (!state.copy.has(ref)) {
      const ex = state.existing.get(ref);
      state.copy.set(ref, { caption: ex?.caption || '', story: ex?.story || '' });
    }
    return state.copy.get(ref);
  };

  const thumbFor = (ref) => {
    if (state.pending.has(ref)) return state.pending.get(ref).thumb;
    const f = state.existing.get(ref);
    return f ? store.thumbUrl(f) : '';
  };
  const metaFor = (ref) => {
    if (state.pending.has(ref)) {
      const p = state.pending.get(ref);
      return { name: p.name, width: p.width, height: p.height, size: p.file?.size || 0, isNew: true, thumb: p.thumb };
    }
    const f = state.existing.get(ref);
    if (f) return { name: f.name || 'Frame', width: f.width, height: f.height, size: f.kind === 'upload' ? f.blob?.size || 0 : 0, isNew: false, thumb: store.thumbUrl(f) };
    return { name: 'Frame', width: 3, height: 2, size: 0, isNew: false, thumb: '' };
  };

  const heading = editing ? 'Edit album' : 'Upload a shoot';
  const lede = editing
    ? 'Refine the details, swap frames or change the layout. Save and the Gallery updates in place.'
    : 'Drop the frames, name the shoot, pick a layout. Publish and it lands in the Gallery right away.';

  root.innerHTML = `
  <div class="s-shell">
    ${studioSidebar(editing ? 'albums' : 'new')}
    <div class="s-frame">
      ${studioTopbar(editing ? 'Edit album' : 'New shoot')}
      <main class="s-main" id="main">
        <header class="s-page-head s-page-head--editor">
          <div>
            <p class="s-crumb"><a href="#/studio/albums">${icon('arrow-left')}<span>All albums</span></a><span aria-hidden="true">/</span><span>${editing ? esc(album.title) : 'New shoot'}</span></p>
            <h1 class="s-title">${heading}</h1>
            <p class="s-sub">${lede}</p>
          </div>
          ${
            editing && album.status === 'published'
              ? `<div class="s-page-head__actions">
                  <a class="sbtn sbtn--ghost" id="ed-view-live" href="#/album/${esc(album.id)}">${icon('eye')}<span>View in Gallery</span></a>
                </div>`
              : ''
          }
        </header>

        <form class="ed-grid" id="ed-form" novalidate autocomplete="off">
          <div class="ed-col">
            <!-- 01 Frames -->
            <section class="s-card ed-card" aria-labelledby="ed-h-frames">
              <div class="s-card__head">
                <div class="s-card__title"><span class="s-step">01</span><h2 id="ed-h-frames">Frames</h2></div>
                <span class="s-chip" id="ed-count">0 frames</span>
              </div>
              <div class="ed-zone" id="ed-zone"></div>
              <div class="ed-progress" id="ed-progress" hidden>
                <div class="ed-progress__row">
                  <span class="s-label" id="ed-progress-text">Preparing…</span>
                  <span class="ed-progress__n" id="ed-progress-n">0 / 0</span>
                </div>
                <div class="ed-progress__bar" role="progressbar" aria-label="Preparing uploads" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="ed-progress-bar"><span id="ed-progress-fill"></span></div>
              </div>
              <div class="ed-pending-wrap" id="ed-pending-wrap" hidden>
                <div class="ed-subhead">
                  <span class="s-label">Frames, captions &amp; stories <b id="ed-pending-n"></b></span>
                  <span class="s-label" id="ed-pending-bytes"></span>
                </div>
                <ul class="ed-pending" id="ed-pending" aria-label="Frames in this shoot"></ul>
              </div>
              <details class="ed-order" id="ed-order" ${state.orderOpen ? 'open' : ''}>
                <summary>${icon('grip')}<span>Arrange frames</span><small>Drag rows, or use the arrows — sets the running order and cover options.</small></summary>
                <ol class="ed-order__list" id="ed-order-list"></ol>
              </details>
              <input type="file" id="ed-files" accept="image/*" multiple hidden>
              <input type="file" id="ed-folder" webkitdirectory multiple hidden>
            </section>

            <!-- 02 Details -->
            <section class="s-card ed-card" aria-labelledby="ed-h-details">
              <div class="s-card__head">
                <div class="s-card__title"><span class="s-step">02</span><h2 id="ed-h-details">Details</h2></div>
                <span class="s-chip s-chip--quiet">Shown on the album page</span>
              </div>
              <div class="ed-fields">
                <div class="field field--wide">
                  <label class="s-label" for="f-title">Album title <em>Required</em></label>
                  <input class="s-input s-input--title" id="f-title" name="title" type="text" maxlength="60" placeholder="Salt &amp; Static" value="${esc(state.fields.title)}" autocomplete="off">
                  <p class="field__hint">Hangs poster-size in the Gallery — two or three words lands best.</p>
                </div>
                <div class="field">
                  <label class="s-label" for="f-category">Category</label>
                  <span class="s-select">
                    <select class="s-input" id="f-category" name="category">
                      ${CATEGORIES.map((c) => `<option value="${esc(c)}" ${state.fields.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                    </select>
                    ${icon('chevron-down')}
                  </span>
                </div>
                <div class="field">
                  <label class="s-label" for="f-date">Shoot date <em>Required</em></label>
                  <input class="s-input" id="f-date" name="date" type="date" value="${esc(state.fields.date)}">
                  <p class="field__hint" id="f-date-hint">${state.auto.date ? 'Read from EXIF when the frames carry it.' : 'Set by hand.'}</p>
                </div>
                <div class="field">
                  <label class="s-label" for="f-location">Location</label>
                  <input class="s-input" id="f-location" name="location" type="text" maxlength="60" placeholder="Big Sur, CA" value="${esc(state.fields.location)}">
                </div>
                <div class="field">
                  <label class="s-label" for="f-client">Client</label>
                  <input class="s-input" id="f-client" name="client" type="text" maxlength="60" placeholder="Names, or “Personal”" value="${esc(state.fields.client)}">
                </div>
                <div class="field field--wide">
                  <label class="s-label" for="f-gear">Camera &amp; lens</label>
                  <input class="s-input" id="f-gear" name="gear" type="text" maxlength="70" placeholder="Sony A7 IV · 35mm f/1.4" value="${esc(state.fields.gear)}">
                  <p class="field__hint" id="f-gear-hint">${state.auto.gear ? 'Filled automatically when your files carry EXIF.' : 'Set by hand.'}</p>
                </div>
                <div class="field field--wide">
                  <label class="s-label" for="f-note">Journal note</label>
                  <textarea class="s-input s-textarea" id="f-note" name="note" rows="4" maxlength="600" placeholder="A few lines about the shoot — the light, what worked, what you’d do differently.">${esc(state.fields.note)}</textarea>
                  <p class="field__hint field__hint--end"><span id="f-note-count">${state.fields.note.length}</span> / 600</p>
                </div>
              </div>
            </section>

            <!-- 03 Layout -->
            <section class="s-card ed-card" aria-labelledby="ed-h-layout">
              <div class="s-card__head">
                <div class="s-card__title"><span class="s-step">03</span><h2 id="ed-h-layout">Layout</h2></div>
                <span class="s-chip s-chip--quiet">How the frames hang</span>
              </div>
              <div class="ed-layouts" id="ed-layouts" role="radiogroup" aria-label="Album layout"></div>
              <div class="ed-cover">
                <div class="ed-subhead">
                  <span class="s-label">Cover frame</span>
                  <span class="s-label" id="ed-cover-note">Used on the Gallery card</span>
                </div>
                <div class="ed-cover__grid" id="ed-cover-grid" role="group" aria-label="Choose a cover frame"></div>
              </div>
            </section>
          </div>

          <aside class="ed-side" aria-label="Preview and save">
            <div class="ed-side__sticky">
              <div class="ed-preview">
                <div class="ed-preview__head">
                  <span class="s-label">Live preview</span>
                  <span class="ed-preview__tag" id="ed-pv-tag">Published</span>
                </div>
                <div class="ed-preview__card">
                  <div class="ed-preview__cover" id="ed-pv-cover"></div>
                  <div class="ed-preview__body">
                    <span class="ed-preview__cat" id="ed-pv-cat"></span>
                    <p class="ed-preview__title" id="ed-pv-title"></p>
                    <p class="ed-preview__meta" id="ed-pv-meta"></p>
                  </div>
                </div>
                <div class="ed-preview__mock" id="ed-pv-mock"></div>
                <p class="ed-preview__foot">${icon('info')}<span>Roughly how the album reads in Gallery. Fonts and motion are added there.</span></p>
              </div>

              <div class="s-card ed-publish">
                <span class="s-label" id="ed-vis-label">Visibility</span>
                <div class="ed-toggle" role="radiogroup" aria-labelledby="ed-vis-label">
                  <label><input type="radio" name="f-status" value="published" ${state.fields.published ? 'checked' : ''}><span>Published</span></label>
                  <label><input type="radio" name="f-status" value="draft" ${state.fields.published ? '' : 'checked'}><span>Draft</span></label>
                </div>
                <p class="ed-publish__hint" id="ed-status-hint"></p>
                <button type="submit" class="sbtn sbtn--em ed-save" id="ed-save"><span id="ed-save-label">Publish album</span>${icon('arrow-right')}</button>
                <button type="button" class="sbtn sbtn--ghost ed-cancel" data-action="cancel-edit">Cancel</button>
              </div>
            </div>
          </aside>
        </form>
      </main>
    </div>
  </div>`;

  const cleanupChrome = wireStudioChrome(root);

  const formEl = $('#ed-form', root);
  const zoneEl = $('#ed-zone', root);
  const pendingWrap = $('#ed-pending-wrap', root);
  const pendingEl = $('#ed-pending', root);
  const orderEl = $('#ed-order', root);
  const orderListEl = $('#ed-order-list', root);
  const coverGridEl = $('#ed-cover-grid', root);
  const layoutsEl = $('#ed-layouts', root);
  const progressEl = $('#ed-progress', root);
  const progressText = $('#ed-progress-text', root);
  const progressN = $('#ed-progress-n', root);
  const progressFill = $('#ed-progress-fill', root);
  const progressBar = $('#ed-progress-bar', root);
  const filesInput = $('#ed-files', root);
  const folderInput = $('#ed-folder', root);
  const countEl = $('#ed-count', root);
  const pendingN = $('#ed-pending-n', root);
  const pendingBytes = $('#ed-pending-bytes', root);
  const pvCover = $('#ed-pv-cover', root);
  const pvCat = $('#ed-pv-cat', root);
  const pvTitle = $('#ed-pv-title', root);
  const pvMeta = $('#ed-pv-meta', root);
  const pvMock = $('#ed-pv-mock', root);
  const pvTag = $('#ed-pv-tag', root);
  const saveLabel = $('#ed-save-label', root);
  const saveBtn = $('#ed-save', root);
  const statusHint = $('#ed-status-hint', root);
  const dateHint = $('#f-date-hint', root);
  const gearHint = $('#f-gear-hint', root);

  /* ---- Zone (drop area) -------------------------------------------------- */
  function renderZone() {
    const hasFrames = state.order.length > 0;
    const busy = state.busy;
    if (!hasFrames) {
      zoneEl.innerHTML = `
        <div class="ed-drop${busy ? ' is-busy' : ''}" aria-busy="${busy}">
          <span class="ed-drop__ico" aria-hidden="true">${icon('upload')}</span>
          <p class="ed-drop__title">${busy ? 'Preparing your frames…' : 'Drop the shoot here'}</p>
          <p class="ed-drop__sub">JPEG, PNG, WebP, AVIF or GIF · up to ${MAX_UPLOAD_MB} MB each · folders welcome</p>
          <div class="ed-drop__actions">
            <button type="button" class="sbtn sbtn--em" data-pick="files" ${busy ? 'disabled' : ''}>${icon('image')}<span>Choose files</span></button>
            <button type="button" class="sbtn sbtn--ghost" data-pick="folder" ${busy ? 'disabled' : ''}>${icon('folder')}<span>Choose a folder</span></button>
          </div>
          <p class="ed-drop__privacy">${icon('info')}<span>Files stay in this browser — nothing is uploaded to a server.</span></p>
        </div>`;
    } else {
      zoneEl.innerHTML = `
        <div class="ed-addbar${busy ? ' is-busy' : ''}">
          <div class="ed-addbar__btns">
            <button type="button" class="sbtn sbtn--ghost sbtn--sm" data-pick="files" ${busy ? 'disabled' : ''}>${icon('plus')}<span>Add files</span></button>
            <button type="button" class="sbtn sbtn--ghost sbtn--sm" data-pick="folder" ${busy ? 'disabled' : ''}>${icon('folder')}<span>Add folder</span></button>
          </div>
          <span class="ed-addbar__hint">${busy ? 'Preparing new frames…' : 'or drop more files anywhere in this box'}</span>
        </div>`;
    }
  }

  function updateProgress(done, total, name) {
    const pct = total ? Math.round((done / total) * 100) : 0;
    progressText.textContent = done >= total ? 'Finishing up…' : `Preparing ${String(done + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')} — ${name}`;
    progressN.textContent = `${done} / ${total}`;
    progressFill.style.width = `${pct}%`;
    progressBar.setAttribute('aria-valuenow', String(pct));
  }

  /* ---- Pending list, cover grid, order list ------------------------------- */
  function renderPending() {
    const refs = state.order;
    countEl.textContent = plural(refs.length, 'frame');
    if (!refs.length) {
      pendingWrap.hidden = true;
      pendingEl.innerHTML = '';
      return;
    }
    pendingWrap.hidden = false;
    pendingN.textContent = `· ${refs.length}`;
    const bytes = refs.reduce((n, r) => n + metaFor(r).size, 0);
    pendingBytes.textContent = bytes ? fmtBytes(bytes) : '';
    pendingEl.innerHTML = refs
      .map((ref, i) => {
        const m = metaFor(ref);
        const cp = copyFor(ref);
        const capId = `ed-cap-${CSS.escape(ref)}`;
        const storyId = `ed-story-${CSS.escape(ref)}`;
        return `<li class="ed-fcard" data-ref="${esc(ref)}" style="--i:${Math.min(i, 16)}">
          <div class="ed-fcard__top">
            <span class="ed-fcard__thumb"><img src="${esc(m.thumb)}" alt="" decoding="async"><span class="ed-chip__n">${pad2(i + 1)}</span></span>
            <span class="ed-fcard__meta"><strong title="${esc(m.name)}">${esc(m.name)}</strong><small>${m.width && m.height ? `${m.width}×${m.height}` : 'Image'}${m.size ? ` · ${fmtBytes(m.size)}` : ''}${state.coverRef === ref ? ' · Cover' : ''}</small></span>
            <button type="button" class="ed-chip__x" data-remove="${esc(ref)}" aria-label="Remove ${esc(m.name)}">${icon('x')}</button>
          </div>
          <div class="ed-fcard__fields">
            <label class="ed-fcard__field" for="${capId}">
              <span class="ed-fcard__label">Caption <em>shown in every layout</em></span>
              <input class="s-input" id="${capId}" type="text" maxlength="140" autocomplete="off" placeholder="A line under the photo — optional" data-copy-ref="${esc(ref)}" data-copy-field="caption" value="${esc(cp.caption)}">
            </label>
            <label class="ed-fcard__field ed-fcard__field--story" for="${storyId}">
              <span class="ed-fcard__label">Story <em data-story-hint>${state.fields.layout === 'editorial' ? 'printed in the editorial margin' : 'shown in Editorial layout'}</em></span>
              <textarea class="s-input s-textarea" id="${storyId}" rows="2" maxlength="420" placeholder="A longer note that prints beside the photo in Editorial — optional" data-copy-ref="${esc(ref)}" data-copy-field="story">${esc(cp.story)}</textarea>
            </label>
          </div>
        </li>`;
      })
      .join('');
  }

  function renderCoverGrid() {
    const refs = state.order;
    coverGridEl.classList.toggle('is-empty', !refs.length);
    if (!refs.length) {
      coverGridEl.innerHTML = `<p class="ed-cover__empty">Add frames first — then pick which one fronts the album.</p>`;
      return;
    }
    coverGridEl.innerHTML = refs
      .map((ref, i) => {
        const th = thumbFor(ref);
        const active = state.coverRef === ref;
        return `<button type="button" class="ed-cover__item${active ? ' is-active' : ''}" data-cover="${esc(ref)}" aria-pressed="${active}" aria-label="Use frame ${pad2(i + 1)} as the cover" title="Frame ${pad2(i + 1)}">
          <img src="${esc(th)}" alt="" decoding="async">
          <span class="ed-cover__n">${pad2(i + 1)}</span>
          <span class="ed-cover__check" aria-hidden="true">${icon('check')}</span>
        </button>`;
      })
      .join('');
  }

  function renderOrderList() {
    const refs = state.order;
    orderEl.hidden = refs.length < 2;
    orderListEl.innerHTML = refs
      .map((ref, i) => {
        const m = metaFor(ref);
        return `<li class="ed-order__row" data-ref="${esc(ref)}" draggable="true">
          <span class="ed-order__grip" aria-hidden="true">${icon('grip')}</span>
          <span class="ed-order__n">${pad2(i + 1)}</span>
          <img class="ed-order__thumb" src="${esc(m.thumb)}" alt="" decoding="async">
          <span class="ed-order__name" title="${esc(m.name)}">${esc(m.name)}${m.isNew ? ' <em>new</em>' : ''}</span>
          <span class="ed-order__btns">
            <button type="button" class="ed-order__btn" data-move="up" ${i === 0 ? 'disabled' : ''} aria-label="Move ${esc(m.name)} up">${icon('chevron-up')}</button>
            <button type="button" class="ed-order__btn" data-move="down" ${i === refs.length - 1 ? 'disabled' : ''} aria-label="Move ${esc(m.name)} down">${icon('chevron-down')}</button>
          </span>
        </li>`;
      })
      .join('');
  }

  function renderLayouts() {
    layoutsEl.innerHTML = LAYOUTS.map((l) => {
      const active = state.fields.layout === l.id;
      return `<label class="ed-layout${active ? ' is-active' : ''}" data-layout="${l.id}">
        <input type="radio" name="f-layout" value="${l.id}" class="sr-only" ${active ? 'checked' : ''}>
        <span class="ed-layout__mock">${mockHTML(l.id, state.order, thumbFor)}</span>
        <span class="ed-layout__row"><strong>${l.name}</strong><span class="ed-layout__radio" aria-hidden="true"></span></span>
        <span class="ed-layout__hint">${esc(l.hint)}</span>
      </label>`;
    }).join('');
  }

  /* ---- Live preview ------------------------------------------------------- */
  function updatePreview() {
    const f = state.fields;
    const th = state.coverRef ? thumbFor(state.coverRef) : '';
    pvCover.innerHTML = th
      ? `<img src="${esc(th)}" alt="">`
      : `<span class="ed-pv-ph">${icon('image')}<small>Cover appears here</small></span>`;
    pvCat.textContent = f.category;
    pvCat.style.background = CAT_TONE[f.category] || '#e8e2d2';
    pvTitle.textContent = f.title.trim() || 'Untitled shoot';
    const bits = [f.date ? fmtDate(f.date) : '', f.location.trim(), `${state.order.length} ${state.order.length === 1 ? 'frame' : 'frames'}`].filter(Boolean);
    pvMeta.textContent = bits.join(' · ');
    pvMock.innerHTML = mockHTML(f.layout, state.order, thumbFor);
    pvTag.textContent = f.published ? 'Published' : 'Draft';
    pvTag.classList.toggle('is-draft', !f.published);
  }

  function updatePublishUI() {
    const { published } = state.fields;
    const wasPublished = state.originalStatus === 'published' && !state.isNew;
    if (published) {
      saveLabel.textContent = state.isNew || state.originalStatus === 'draft' ? 'Publish album' : 'Save changes';
      statusHint.textContent = state.isNew
        ? 'Goes straight to the Gallery wall the moment you publish.'
        : state.originalStatus === 'draft'
        ? 'Publishing now puts this album on the Gallery wall.'
        : 'Already live — saving refreshes the album in the Gallery.';
    } else {
      saveLabel.textContent = state.isNew || state.originalStatus === 'published' ? 'Save as draft' : 'Save draft';
      statusHint.textContent = wasPublished
        ? 'Switching to draft pulls it off the Gallery wall until you publish again.'
        : 'Drafts stay in Studio only — publish whenever it feels ready.';
    }
  }

  function renderAll() {
    renderZone();
    renderPending();
    renderCoverGrid();
    renderOrderList();
    updatePreview();
    updatePublishUI();
  }

  /* ---- EXIF autofill ------------------------------------------------------ */
  async function autofillFromExif() {
    if (!state.auto.title && !state.auto.date && !state.auto.gear) return;
    const firstRefs = state.order.filter((r) => state.pending.has(r)).slice(0, 3);
    if (!firstRefs.length) return;
    let exifDate = null;
    let exifGear = '';
    for (const ref of firstRefs) {
      const p = state.pending.get(ref);
      if (!p) continue;
      if (p.exif === undefined) {
        try {
          p.exif = await readExifFromFile(p.file);
        } catch {
          p.exif = null;
        }
      }
      if (p.exif) {
        if (!exifDate && p.exif.date) exifDate = p.exif.date;
        if (!exifGear) exifGear = describeGear(p.exif);
      }
      if (exifDate && exifGear && !state.auto.title) break;
    }
    let changed = false;
    if (exifDate && state.auto.date) {
      state.fields.date = exifDate;
      const dateEl = $('#f-date', formEl);
      if (dateEl) dateEl.value = exifDate;
      dateHint.textContent = `Read from EXIF (${fmtDate(exifDate)}). Pick another date if you like.`;
      changed = true;
    }
    if (exifGear && state.auto.gear) {
      state.fields.gear = exifGear;
      const gearEl = $('#f-gear', formEl);
      if (gearEl) gearEl.value = exifGear;
      gearHint.textContent = 'Read from EXIF — edit it if you like.';
      changed = true;
    }
    if (state.auto.title && !state.fields.title.trim()) {
      const p = firstRefs.map((r) => state.pending.get(r))[0];
      const guess = p ? titleFromFilename(p.name) : '';
      if (guess) {
        state.fields.title = guess;
        const titleEl = $('#f-title', formEl);
        if (titleEl && !titleEl.value.trim()) titleEl.value = guess;
        changed = true;
      }
    }
    if (changed) updatePreview();
  }

  /* ---- Adding frames ------------------------------------------------------ */
  let keySeq = 0;
  let dragDepth = 0;

  async function addFiles(fileList) {
    if (state.busy) {
      toast('Still preparing the last batch — one moment', 'info');
      return;
    }
    if (state.saving) return;
    const raw = Array.from(fileList || []);
    const files = filterImageFiles(raw);
    const dropped = raw.length - files.length;
    if (!files.length) {
      toast(raw.length ? 'Those files don’t look like images — try JPEG, PNG, WebP, AVIF or GIF' : 'No files to add', 'error');
      return;
    }
    state.busy = true;
    renderZone();
    progressEl.hidden = false;
    updateProgress(0, files.length, files[0].name);
    await new Promise((r) => setTimeout(r, 30));

    let added = 0;
    const rejected = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const key = `p_${Date.now().toString(36)}_${++keySeq}`;
        const prepared = await prepareUpload(file, key);
        state.pending.set(key, prepared);
        state.order.push(key);
        if (!state.coverRef) state.coverRef = key;
        added += 1;
      } catch (err) {
        rejected.push(err?.message || file.name);
      }
      updateProgress(i + 1, files.length, files[i].name);
      await new Promise((r) => setTimeout(r, 0));
    }
    state.busy = false;
    progressEl.hidden = true;
    if (added) state.dirty = true;
    await autofillFromExif();
    renderAll();
    if (rejected.length) {
      console.warn('[OKTN] skipped uploads:', rejected, dropped ? `${dropped} non-image files ignored` : '');
    }
    const skipped = dropped + rejected.length;
    if (!added) {
      toast(rejected[0] || 'Couldn’t read those images — try JPEG, PNG or WebP', 'error');
    } else {
      toast(`Added ${plural(added, 'frame')}${skipped ? ` · ${skipped} skipped` : ''}`, skipped ? 'info' : 'ok');
    }
  }

  function removeRef(ref) {
    if (!state.existing.has(ref) && !state.pending.has(ref)) return;
    const idx = state.order.indexOf(ref);
    if (idx < 0) return;
    state.order.splice(idx, 1);
    if (state.pending.has(ref)) state.pending.delete(ref);
    if (state.coverRef === ref) state.coverRef = state.order[Math.min(idx, state.order.length - 1)] || null;
    state.dirty = true;
    renderAll();
  }

  function moveRef(ref, delta) {
    const i = state.order.indexOf(ref);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= state.order.length) return;
    [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
    state.dirty = true;
    renderPending();
    renderCoverGrid();
    renderOrderList();
    updatePreview();
    orderListEl.querySelector(`[data-ref="${CSS.escape(ref)}"] [data-move="${delta < 0 ? 'up' : 'down'}"]`)?.focus();
  }

  function dropRef(dragRef, targetRef, after) {
    if (!dragRef || dragRef === targetRef) return;
    const from = state.order.indexOf(dragRef);
    if (from < 0) return;
    state.order.splice(from, 1);
    let to = state.order.indexOf(targetRef);
    if (to < 0) to = after ? state.order.length : 0;
    else to = after ? to + 1 : to;
    state.order.splice(clamp(to, 0, state.order.length), 0, dragRef);
    state.dirty = true;
    renderAll();
  }

  /* ---- Events: zone --------------------------------------------------------- */
  zoneEl.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]')?.dataset.pick;
    if (!pick || state.busy) return;
    if (pick === 'files') filesInput.click();
    else if (pick === 'folder') folderInput.click();
  });

  filesInput.addEventListener('change', () => {
    const files = Array.from(filesInput.files || []);
    filesInput.value = '';
    if (files.length) addFiles(files);
  });
  folderInput.addEventListener('change', () => {
    const files = Array.from(folderInput.files || []);
    folderInput.value = '';
    if (files.length) addFiles(files);
  });
  folderInput.addEventListener('click', () => {
    // no-op guard: some browsers keep the directory picker on the attribute alone
  });

  zoneEl.addEventListener('dragenter', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth += 1;
    if (!state.busy) zoneEl.classList.add('is-drag');
  });
  zoneEl.addEventListener('dragover', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = state.busy ? 'none' : 'copy';
  });
  zoneEl.addEventListener('dragleave', (e) => {
    if (!hasFiles(e)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) zoneEl.classList.remove('is-drag');
  });
  zoneEl.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.stopPropagation();
    dragDepth = 0;
    zoneEl.classList.remove('is-drag');
    if (state.busy || state.saving) return;
    const dt = e.dataTransfer;
    const entries = dt.items ? Array.from(dt.items).map((it) => it.webkitGetAsEntry?.()).filter(Boolean) : [];
    if (entries.length) {
      toast('Reading the drop…', 'info', 1600);
      collectFromEntries(entries)
        .then((files) => addFiles(files))
        .catch(() => addFiles(Array.from(dt.files || [])));
    } else {
      addFiles(Array.from(dt.files || []));
    }
  });
  const onWinDragOver = (e) => {
    if (hasFiles(e)) e.preventDefault();
  };
  const onWinDrop = (e) => {
    if (hasFiles(e)) e.preventDefault();
  };
  window.addEventListener('dragover', onWinDragOver);
  window.addEventListener('drop', onWinDrop);

  /* ---- Events: form fields ---------------------------------------------------- */
  formEl.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !t.name) return;
    if (t.name === 'title') {
      state.fields.title = t.value;
      state.auto.title = false;
      state.dirty = true;
      updatePreview();
    } else if (t.name === 'location') {
      state.fields.location = t.value;
      state.dirty = true;
      updatePreview();
    } else if (t.name === 'client') {
      state.fields.client = t.value;
      state.dirty = true;
    } else if (t.name === 'note') {
      state.fields.note = t.value;
      state.dirty = true;
      $('#f-note-count', formEl).textContent = String(t.value.length);
    } else if (t.name === 'gear') {
      state.fields.gear = t.value;
      state.auto.gear = false;
      state.dirty = true;
      gearHint.textContent = 'Set by hand.';
    }
  });
  formEl.addEventListener('change', (e) => {
    const t = e.target;
    if (!t) return;
    if (t.name === 'category') {
      state.fields.category = t.value;
      state.dirty = true;
      updatePreview();
    } else if (t.name === 'date') {
      state.fields.date = t.value;
      state.auto.date = false;
      state.dirty = true;
      dateHint.textContent = 'Set by hand.';
      updatePreview();
    } else if (t.name === 'gear') {
      if (state.auto.gear) {
        state.auto.gear = false;
        state.dirty = true;
        gearHint.textContent = 'Set by hand.';
      }
    } else if (t.name === 'f-layout') {
      state.fields.layout = t.value;
      state.dirty = true;
      layoutsEl.querySelectorAll('.ed-layout').forEach((c) => c.classList.toggle('is-active', c.dataset.layout === t.value));
      const editorial = t.value === 'editorial';
      pendingEl.dataset.editorial = String(editorial);
      pendingEl.querySelectorAll('[data-story-hint]').forEach((el) => {
        el.textContent = editorial ? 'printed in the editorial margin' : 'shown in Editorial layout';
      });
      updatePreview();
    } else if (t.name === 'f-status') {
      state.fields.published = t.value === 'published';
      state.dirty = true;
      updatePublishUI();
      updatePreview();
    }
  });
  /* ---- Events: frame list, cover grid, order list ----------------------------- */
  pendingEl.addEventListener('input', (e) => {
    const el = e.target.closest('[data-copy-ref]');
    if (!el) return;
    const cp = copyFor(el.dataset.copyRef);
    if (el.dataset.copyField === 'caption') cp.caption = el.value;
    else if (el.dataset.copyField === 'story') cp.story = el.value;
    state.dirty = true;
  });
  pendingEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    const ref = btn.dataset.remove;
    const idx = state.order.indexOf(ref);
    removeRef(ref);
    // keep keyboard users anchored near where the removed item was
    const next = pendingEl.querySelectorAll('[data-remove]');
    (next[Math.min(idx, next.length - 1)] || zoneEl.querySelector('[data-pick="files"]'))?.focus();
  });

  coverGridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cover]');
    if (!btn) return;
    const ref = btn.dataset.cover;
    if (!state.order.includes(ref)) return;
    state.coverRef = ref;
    state.dirty = true;
    renderCoverGrid();
    updatePreview();
    coverGridEl.querySelector(`[data-cover="${CSS.escape(ref)}"]`)?.focus();
  });

  orderListEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-move]');
    if (!btn || btn.disabled) return;
    const row = btn.closest('[data-ref]');
    if (!row) return;
    moveRef(row.dataset.ref, btn.dataset.move === 'up' ? -1 : 1);
  });

  /* Drag-to-reorder rows */
  let dragRef = null;
  const clearDropMarks = () => orderListEl.querySelectorAll('.is-drop-before,.is-drop-after').forEach((el) => el.classList.remove('is-drop-before', 'is-drop-after'));
  orderListEl.addEventListener('dragstart', (e) => {
    const row = e.target.closest('.ed-order__row');
    if (!row) return;
    dragRef = row.dataset.ref;
    row.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', dragRef);
    } catch {
      /* ignore */
    }
  });
  orderListEl.addEventListener('dragover', (e) => {
    if (!dragRef) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const over = e.target.closest('.ed-order__row');
    clearDropMarks();
    if (!over || over.dataset.ref === dragRef) return;
    const rect = over.getBoundingClientRect();
    over.classList.add(e.clientY < rect.top + rect.height / 2 ? 'is-drop-before' : 'is-drop-after');
  });
  orderListEl.addEventListener('drop', (e) => {
    if (!dragRef) return;
    e.preventDefault();
    const over = e.target.closest('.ed-order__row');
    const ref = dragRef;
    dragRef = null;
    clearDropMarks();
    orderListEl.querySelectorAll('.is-dragging').forEach((el) => el.classList.remove('is-dragging'));
    if (!over || over.dataset.ref === ref) return;
    const rect = over.getBoundingClientRect();
    dropRef(ref, over.dataset.ref, e.clientY >= rect.top + rect.height / 2);
    orderListEl.querySelector(`[data-ref="${CSS.escape(ref)}"]`)?.focus?.();
  });
  orderListEl.addEventListener('dragend', () => {
    dragRef = null;
    clearDropMarks();
    orderListEl.querySelectorAll('.is-dragging').forEach((el) => el.classList.remove('is-dragging'));
  });

  orderEl.addEventListener('toggle', () => {
    state.orderOpen = orderEl.open;
  });

  /* ---- Save ------------------------------------------------------------------ */
  function invalid(message, selector) {
    toast(message, 'error');
    const el = selector ? $(selector, formEl) : null;
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  async function save() {
    if (state.saving || state.busy) {
      if (state.busy) toast('One moment — still preparing your frames', 'info');
      return;
    }
    const f = state.fields;
    const title = f.title.trim().replace(/\s+/g, ' ');
    if (!title) return invalid('Give the shoot a title first — it hangs poster-size in the Gallery.', '#f-title');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date || '')) return invalid('Pick a shoot date so the album sorts correctly.', '#f-date');
    if (!state.order.length) {
      toast('Add at least one frame before saving', 'error');
      $('#ed-zone', root)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const published = Boolean(f.published);
    const status = published ? 'published' : 'draft';
    const fields = {
      title,
      category: f.category,
      date: f.date,
      location: f.location.trim(),
      client: f.client.trim(),
      gear: f.gear.trim(),
      layout: f.layout,
      note: f.note.trim(),
      status,
    };
    const framesMeta = {};
    for (const ref of state.order) {
      const cp = copyFor(ref);
      framesMeta[ref] = { caption: String(cp.caption || '').trim().slice(0, 140), story: String(cp.story || '').trim().slice(0, 420) };
    }
    const pendingAdds = state.order.filter((r) => state.pending.has(r)).map((r) => state.pending.get(r));
    const removeIds = state.originalIds.filter((fid) => !state.order.includes(fid));
    const coverRef = state.coverRef && state.order.includes(state.coverRef) ? state.coverRef : state.order[0] || null;

    state.saving = true;
    saveBtn.disabled = true;
    saveBtn.classList.add('is-loading');
    try {
      const saved = await store.saveAlbumBundle({
        id: state.albumId || undefined,
        isNew: state.isNew,
        fields,
        coverRef,
        order: state.order,
        pendingAdds,
        framesMeta,
        removeIds,
      });
      state.dirty = false;
      state.saving = false;
      saveBtn.disabled = false;
      saveBtn.classList.remove('is-loading');
      const wentLive = published;
      const firstTime = state.isNew || state.originalStatus === 'draft';
      if (wentLive) {
        ctx.navigate(`#/album/${saved.id}`);
        toast(firstTime ? 'Published — live on the Gallery wall' : 'Changes saved — live in the Gallery', 'ok');
      } else {
        ctx.navigate('#/studio/albums');
        toast(firstTime ? 'Draft saved — publish it whenever it’s ready' : 'Changes saved to the draft', 'ok');
      }
    } catch (err) {
      console.error(err);
      state.saving = false;
      saveBtn.disabled = false;
      saveBtn.classList.remove('is-loading');
      const quota = err?.name === 'QuotaExceededError' || /quota/i.test(String(err?.message || ''));
      toast(
        quota
          ? 'Browser storage is full — remove a sample album or an old shoot, then try again'
          : 'Couldn’t save the album. Your changes are still here — try again.',
        'error',
        6000
      );
    }
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    save();
  });

  async function cancelEdit() {
    if (state.saving) return;
    if (state.dirty) {
      const ok = await confirmDialog({
        title: 'Discard unsaved changes?',
        body: state.isNew
          ? 'This shoot hasn’t been saved yet. Leaving now drops the selected frames and details.'
          : 'Your edits to this album haven’t been saved. They’ll be lost if you leave now.',
        confirmLabel: 'Discard & leave',
        cancelLabel: 'Keep editing',
        danger: true,
      });
      if (!ok) return;
    }
    state.dirty = false;
    ctx.navigate('#/studio/albums');
  }

  formEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="cancel-edit"]')) cancelEdit();
  });

  /* ---- Unload guard ----------------------------------------------------------- */
  const onBeforeUnload = (e) => {
    if (state.dirty) {
      e.preventDefault();
      e.returnValue = '';
    }
  };
  window.addEventListener('beforeunload', onBeforeUnload);

  /* ---- Initial paint ------------------------------------------------------------ */
  renderLayouts();
  renderAll();

  // Expose a synchronous save hook for keyboard shortcut ⌘/Ctrl+S.
  const onKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (!state.saving && !state.busy) save();
    }
  };
  window.addEventListener('keydown', onKey);

  return () => {
    cleanupChrome();
    window.removeEventListener('beforeunload', onBeforeUnload);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('dragover', onWinDragOver);
    window.removeEventListener('drop', onWinDrop);
    if (activeState === state) activeState = null;
  };
}
