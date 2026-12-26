// OKTN — Studio: dashboard and album library (the workspace).

import { store } from '../lib/store.js';
import {
  $, esc, icon, slug, pad2, fmtDate, fmtBytes, fmtMonthYearLong, relTime, plural, todayISO, debounce, layoutName, CATEGORIES,
} from '../lib/util.js';
import { studioSidebar, studioTopbar, wireStudioChrome } from './studio-chrome.js';
import { toast, confirmDialog } from '../lib/ui.js';
import { SITE } from '../data/site-config.js';

export const CAT_TONE = {
  Editorial: 'var(--cat-editorial)',
  Wedding: 'var(--cat-wedding)',
  Portrait: 'var(--cat-portrait)',
  Street: 'var(--cat-street)',
  Landscape: 'var(--cat-landscape)',
  Studio: 'var(--cat-studio)',
};
const catColor = (c) => CAT_TONE[c] || 'var(--s-muted)';

export function statusPill(status) {
  return status === 'published'
    ? `<span class="s-status s-status--live"><i aria-hidden="true"></i>Published</span>`
    : `<span class="s-status s-status--draft"><i aria-hidden="true"></i>Draft</span>`;
}
export function frameCount(albumId) {
  return store.getFrames(albumId).length;
}

/* ====================================================================== */
/* DASHBOARD                                                              */
/* ====================================================================== */
export function mountStudio(root, params, ctx) {
  const stats = store.getStats();
  const albums = store.getAlbums();
  const activity = store.getMonthlyActivity(8);
  const maxFrames = Math.max(1, ...activity.map((b) => b.frames));
  const windowFrames = activity.reduce((n, b) => n + b.frames, 0);
  const windowAlbums = activity.reduce((n, b) => n + b.albums, 0);
  const recent = albums.slice(0, 6);

  const catRows = Object.entries(stats.byCategory).sort((a, b) => b[1] - a[1]);
  const maxCat = Math.max(1, ...catRows.map(([, n]) => n));

  const statCards = [
    {
      label: 'Albums', value: stats.total, icon: 'albums',
      sub: stats.total ? `<b class="s-up">${stats.published} live</b> · ${stats.drafts} draft` : 'Nothing archived yet',
    },
    {
      label: 'Frames', value: stats.frames, icon: 'image',
      sub: !stats.frames
        ? 'Appear here once you upload'
        : stats.uploadFrames
        ? `${stats.uploadFrames} uploaded · ${stats.frames - stats.uploadFrames} samples`
        : `${stats.frames} from sample albums`,
    },
    {
      label: 'Published', value: stats.published, icon: 'eye',
      sub: stats.published ? `<b class="s-up">On the Gallery wall</b>` : 'Publish an album to fill the wall',
    },
    {
      label: 'Uploads', value: fmtBytes(stats.uploadBytes), icon: 'upload', mono: true,
      sub: `${plural(stats.uploadFrames, 'frame')} kept in this browser`,
    },
  ];

  const BAR_MAX_PX = 168;
  const bars = activity
    .map((b, i) => {
      const px = b.frames ? Math.max(14, Math.round((b.frames / maxFrames) * BAR_MAX_PX)) : 0;
      return `<div class="s-barcol" style="--i:${i}">
        <div class="s-bar${b.frames ? '' : ' is-zero'}" style="--h:${px}px" title="${esc(`${b.label} ${b.y} — ${plural(b.frames, 'frame')}, ${plural(b.albums, 'album')}`)}" tabindex="0" aria-label="${esc(`${b.label} ${b.y}: ${plural(b.frames, 'frame')}, ${plural(b.albums, 'album')}`)}">
          <span class="s-bar__fill"></span>
          <span class="s-bar__tip" aria-hidden="true"><b>${b.frames}</b> ${b.frames === 1 ? 'frame' : 'frames'} · ${b.albums} ${b.albums === 1 ? 'album' : 'albums'}</span>
        </div>
        <span class="s-barcol__label" aria-hidden="true">${b.label}<small>${String(b.y).slice(2)}</small></span>
      </div>`;
    })
    .join('');

  const tableHTML = recent.length
    ? `<div class="s-table-wrap">
        <table class="s-table s-table--dash">
          <thead>
            <tr>
              <th scope="col">Album</th>
              <th scope="col" class="col-date">Shoot date</th>
              <th scope="col" class="num col-frames">Frames</th>
              <th scope="col" class="col-layout">Layout</th>
              <th scope="col">Status</th>
              <th scope="col" class="num col-updated">Updated</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            ${recent
              .map((a) => {
                const cover = store.getCoverFrame(a);
                const n = frameCount(a.id);
                return `<tr>
                  <td>
                    <a class="s-albumcell" href="#/studio/album/${esc(a.id)}">
                      <span class="s-albumcell__thumb">${cover ? `<img src="${esc(store.thumbUrl(cover))}" alt="" loading="lazy" decoding="async">` : icon('image')}</span>
                      <span class="s-albumcell__txt">
                        <strong>${esc(a.title)}</strong>
                        <small><span class="s-dot" style="--c:${catColor(a.category)}"></span>${esc(a.category)}${a.seed ? ' · sample' : ''}</small>
                      </span>
                    </a>
                  </td>
                  <td class="mono col-date">${fmtDate(a.date)}</td>
                  <td class="num mono col-frames">${pad2(n)}</td>
                  <td class="mono dim col-layout">${esc(layoutName(a.layout))}</td>
                  <td>${statusPill(a.status)}</td>
                  <td class="num mono dim col-updated">${esc(relTime(a.updatedAt))}</td>
                  <td class="s-table__go">
                    <span class="s-rowacts">
                      ${
                        a.status === 'published'
                          ? `<a class="s-iconbtn s-iconbtn--view" href="#/album/${esc(a.id)}" aria-label="View ${esc(a.title)} in the Gallery" title="View in Gallery">${icon('eye')}<span>View in Gallery</span></a>`
                          : ''
                      }
                      <a class="s-iconbtn s-act-edit" href="#/studio/album/${esc(a.id)}" aria-label="Edit ${esc(a.title)}" title="Edit">${icon('pencil')}</a>
                    </span>
                  </td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`
    : `<div class="s-empty s-empty--card">
        <span class="s-empty__ico">${icon('upload')}</span>
        <h3>No albums yet.</h3>
        <p>Upload a shoot, pick a layout and publish — it’s the fastest way to see how Studio and the Gallery fit together.</p>
        <div class="s-empty__actions">
          <a class="sbtn sbtn--em" href="#/studio/new">${icon('plus')}<span>New shoot</span></a>
          ${stats.seed === 0 ? `<button type="button" class="sbtn sbtn--ghost" data-action="restore-samples">${icon('sparkle')}<span>Restore samples</span></button>` : ''}
        </div>
      </div>`;

  root.innerHTML = `
  <div class="s-shell">
    ${studioSidebar('dashboard')}
    <div class="s-frame">
      ${studioTopbar('Overview')}
      <main class="s-main" id="main">
        <header class="s-page-head">
          <div>
            <p class="s-eyebrow">${fmtDate(todayISO())} · ${esc(SITE.fullName)} v${esc(SITE.version)}</p>
            <h1 class="s-title">Studio overview</h1>
            <p class="s-sub">Upload a shoot, shape it into an album, and it lands in the Gallery the moment you publish.</p>
          </div>
          <div class="s-page-head__actions">
            <a class="sbtn sbtn--em" href="#/studio/new">${icon('plus')}<span>New shoot</span></a>
            <a class="sbtn sbtn--ghost" href="#/">${icon('layout')}<span>View gallery</span></a>
          </div>
        </header>

        <section class="s-stats" aria-label="Archive at a glance">
          ${statCards
            .map(
              (c, i) => `<article class="s-card s-stat" style="--i:${i}">
                <div class="s-stat__top"><span class="s-label">${esc(c.label)}</span><span class="s-stat__ico">${icon(c.icon)}</span></div>
                <p class="s-stat__value${c.mono ? ' is-mono' : ''}" data-count="${esc(c.value)}">${esc(c.value)}</p>
                <p class="s-stat__sub">${c.sub}</p>
              </article>`
            )
            .join('')}
        </section>

        <div class="s-two">
          <section class="s-card s-chart" aria-labelledby="chart-title">
            <div class="s-card__head">
              <div>
                <h2 id="chart-title">Shoot activity</h2>
                <p class="s-card__sub">Frames archived per month, counted by shoot date.</p>
              </div>
              <div class="s-chart__totals">
                <span class="s-chip"><b>${windowFrames}</b> frames</span>
                <span class="s-chip"><b>${windowAlbums}</b> albums</span>
              </div>
            </div>
            ${
              stats.total
                ? `<div class="s-bars" role="group" aria-label="Frames per month">${bars}</div>`
                : `<div class="s-empty s-empty--flat">
                    <h3>Nothing charted yet.</h3>
                    <p>Once an album has a shoot date, its frames show up here by month.</p>
                    <a class="sbtn sbtn--em sbtn--sm" href="#/studio/new">${icon('plus')}<span>New shoot</span></a>
                  </div>`
            }
          </section>

          <section class="s-card s-break" aria-labelledby="break-title">
            <div class="s-card__head">
              <div>
                <h2 id="break-title">Category breakdown</h2>
                <p class="s-card__sub">How your archive splits across kinds of work.</p>
              </div>
            </div>
            ${
              catRows.length
                ? `<ul class="s-break__list">
                    ${catRows
                      .map(
                        ([cat, n]) => `<li>
                          <span class="s-break__name"><i class="s-dot" style="--c:${catColor(cat)}"></i>${esc(cat)}</span>
                          <span class="s-break__bar"><i style="width:${Math.round((n / maxCat) * 100)}%;--c:${catColor(cat)}"></i></span>
                          <span class="s-break__n">${n}</span>
                        </li>`
                      )
                      .join('')}
                  </ul>`
                : `<div class="s-empty s-empty--flat"><p>No categories yet — they appear as you file albums.</p></div>`
            }
          </section>
        </div>

        <section class="s-card s-table-card" aria-labelledby="recent-title">
          <div class="s-card__head">
            <div>
              <h2 id="recent-title">Recent albums</h2>
              <p class="s-card__sub">Newest shoots first · ${plural(stats.total, 'album')} in the archive.</p>
            </div>
            <a class="s-link" href="#/studio/albums"><span>All albums</span>${icon('arrow-right')}</a>
          </div>
          ${tableHTML}
        </section>

        <section class="s-card s-demo" aria-labelledby="demo-title">
          <span class="s-demo__ico" aria-hidden="true">${icon('sparkle')}</span>
          <div class="s-demo__txt">
            <h2 id="demo-title">Sample albums</h2>
            <p>${
              stats.seed
                ? `${plural(stats.seed, 'album')} of labelled sample albums keep the Gallery populated while you explore. They live only in this browser — clear them whenever you like.`
                : 'No sample albums in the archive. Bring them back to explore every layout with finished data.'
            }</p>
          </div>
          <button type="button" class="sbtn sbtn--ghost sbtn--sm" data-action="${stats.seed ? 'remove-samples' : 'restore-samples'}">
            ${icon(stats.seed ? 'trash' : 'sparkle')}<span>${stats.seed ? 'Remove samples' : 'Restore samples'}</span>
          </button>
        </section>
      </main>
    </div>
  </div>`;

  const cleanupChrome = wireStudioChrome(root);
  const shellEl = $('.s-shell', root);

  shellEl.addEventListener('click', async (e) => {
    const act = e.target.closest('[data-action]')?.dataset.action;
    if (!act) return;
    if (act === 'remove-samples') {
      const ok = await confirmDialog({
        title: 'Remove the sample albums?',
        body: 'Every album marked “sample” leaves the archive and the Gallery. Your own uploads are untouched. You can restore the samples from this card later.',
        confirmLabel: 'Remove samples',
        danger: true,
      });
      if (!ok) return;
      try {
        const n = await store.removeSampleAlbums();
        ctx.refresh({ keepScroll: true });
        toast(`Removed ${plural(n, 'sample album')}`, 'ok');
      } catch (err) {
        console.error(err);
        toast('Couldn’t remove the samples — try again', 'error');
      }
    } else if (act === 'restore-samples') {
      try {
        const added = await store.restoreSampleAlbums();
        ctx.refresh({ keepScroll: true });
        toast(`Restored ${plural(added.albums, 'sample album')}`);
      } catch (err) {
        console.error(err);
        toast('Couldn’t restore the samples', 'error');
      }
    }
  });

  return cleanupChrome;
}

/* ====================================================================== */
/* ALL ALBUMS                                                             */
/* ====================================================================== */
const aState = { q: '', status: 'all', cat: 'all', sort: 'newest' };

export function mountStudioAlbums(root, params, ctx) {
  root.innerHTML = `
  <div class="s-shell">
    ${studioSidebar('albums')}
    <div class="s-frame">
      ${studioTopbar('Albums')}
      <main class="s-main" id="main">
        <header class="s-page-head">
          <div>
            <p class="s-eyebrow">Library</p>
            <h1 class="s-title">All albums</h1>
            <p class="s-sub">Every shoot in the archive. Edit a draft, publish it, or clear out what no longer belongs.</p>
          </div>
          <div class="s-page-head__actions">
            <a class="sbtn sbtn--em" href="#/studio/new">${icon('plus')}<span>New shoot</span></a>
            <a class="sbtn sbtn--ghost" href="#/">${icon('layout')}<span>View gallery</span></a>
          </div>
        </header>

        <section class="s-card s-lib" aria-label="Album library">
          <div class="s-toolbar">
            <div class="s-seg" id="a-status" role="group" aria-label="Filter by status"></div>
            <div class="s-toolbar__right">
              <label class="s-search" for="a-search">
                ${icon('search')}
                <span class="sr-only">Search albums</span>
                <input id="a-search" type="search" placeholder="Search title, client, place…" autocomplete="off" spellcheck="false">
              </label>
              <span class="s-select s-select--sm">
                <label class="sr-only" for="a-cat">Filter by category</label>
                <select id="a-cat"></select>
                ${icon('chevron-down')}
              </span>
              <span class="s-select s-select--sm">
                <label class="sr-only" for="a-sort">Sort albums</label>
                <select id="a-sort">
                  <option value="newest">Newest shoot</option>
                  <option value="oldest">Oldest shoot</option>
                  <option value="added">Recently added</option>
                  <option value="frames">Most frames</option>
                  <option value="az">Title A–Z</option>
                </select>
                ${icon('chevron-down')}
              </span>
            </div>
          </div>
          <div id="a-results"></div>
        </section>
      </main>
    </div>
  </div>`;

  const cleanupChrome = wireStudioChrome(root);
  const shellEl = $('.s-shell', root);
  const statusEl = $('#a-status', root);
  const searchEl = $('#a-search', root);
  const catEl = $('#a-cat', root);
  const sortEl = $('#a-sort', root);
  const resultsEl = $('#a-results', root);

  const all = () => store.getAlbums();

  function visible() {
    let list = all();
    if (aState.status !== 'all') list = list.filter((a) => a.status === aState.status);
    if (aState.cat !== 'all') list = list.filter((a) => a.category === aState.cat);
    const q = aState.q.trim().toLowerCase();
    if (q) {
      list = list.filter((a) =>
        [a.title, a.category, a.client, a.location, a.gear, a.note].join(' ').toLowerCase().includes(q)
      );
    }
    const n = (a) => frameCount(a.id);
    switch (aState.sort) {
      case 'oldest':
        return list.sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.createdAt - b.createdAt);
      case 'added':
        return list.sort((a, b) => b.createdAt - a.createdAt);
      case 'frames':
        return list.sort((a, b) => n(b) - n(a));
      case 'az':
        return list.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }));
      default:
        return list.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt);
    }
  }

  function renderStatus() {
    const list = all();
    const counts = {
      all: list.length,
      published: list.filter((a) => a.status === 'published').length,
      draft: list.filter((a) => a.status === 'draft').length,
    };
    statusEl.innerHTML = [
      ['all', 'All'],
      ['published', 'Published'],
      ['draft', 'Drafts'],
    ]
      .map(
        ([k, label]) =>
          `<button type="button" class="s-seg__btn" data-status="${k}" aria-pressed="${aState.status === k}">${label}<span>${counts[k]}</span></button>`
      )
      .join('');
  }

  function renderCats() {
    const present = [...new Set(all().map((a) => a.category))].sort((a, b) => {
      const ia = CATEGORIES.indexOf(a);
      const ib = CATEGORIES.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
    });
    if (aState.cat !== 'all' && !present.includes(aState.cat)) aState.cat = 'all';
    catEl.innerHTML =
      `<option value="all">All categories</option>` +
      present.map((c) => `<option value="${esc(c)}" ${aState.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('');
  }

  function rowHTML(a) {
    const cover = store.getCoverFrame(a);
    const n = frameCount(a.id);
    return `<tr data-id="${esc(a.id)}">
      <td>
        <a class="s-albumcell" href="#/studio/album/${esc(a.id)}">
          <span class="s-albumcell__thumb">${cover ? `<img src="${esc(store.thumbUrl(cover))}" alt="" loading="lazy" decoding="async">` : icon('image')}</span>
          <span class="s-albumcell__txt">
            <strong>${esc(a.title)}</strong>
            <small>${a.seed ? '<span class="s-flag">Sample</span>' : ''}${esc(a.client || 'No client')}${a.location ? ` · ${esc(a.location)}` : ''}</small>
          </span>
        </a>
      </td>
      <td class="col-cat"><span class="s-catpill"><i class="s-dot" style="--c:${catColor(a.category)}"></i>${esc(a.category)}</span></td>
      <td class="mono col-date">${fmtDate(a.date)}</td>
      <td class="num mono col-frames">${pad2(n)}</td>
      <td class="mono dim col-layout">${esc(layoutName(a.layout))}</td>
      <td>${statusPill(a.status)}</td>
      <td class="s-table__actions">
        <span class="s-rowacts">
          <a class="s-iconbtn s-act-edit" href="#/studio/album/${esc(a.id)}" aria-label="Edit ${esc(a.title)}" title="Edit">${icon('pencil')}</a>
          ${a.status === 'published' ? `<a class="s-iconbtn s-iconbtn--view s-act-view" href="#/album/${esc(a.id)}" aria-label="View ${esc(a.title)} in the Gallery" title="View in Gallery">${icon('eye')}<span>View in Gallery</span></a>` : ''}
          <button type="button" class="s-iconbtn s-iconbtn--danger" data-delete="${esc(a.id)}" aria-label="Delete ${esc(a.title)}" title="Delete">${icon('trash')}</button>
        </span>
      </td>
    </tr>`;
  }

  function renderResults() {
    const total = all().length;
    const list = visible();
    if (!total) {
      resultsEl.innerHTML = `<div class="s-empty s-empty--card">
        <span class="s-empty__ico">${icon('upload')}</span>
        <h3>The archive is empty.</h3>
        <p>Upload your first shoot — or restore the labelled sample albums to see the library populated.</p>
        <div class="s-empty__actions">
          <a class="sbtn sbtn--em" href="#/studio/new">${icon('plus')}<span>New shoot</span></a>
          <button type="button" class="sbtn sbtn--ghost" data-action="restore-samples">${icon('sparkle')}<span>Restore samples</span></button>
        </div>
      </div>`;
      return;
    }
    if (!list.length) {
      resultsEl.innerHTML = `<div class="s-empty s-empty--card">
        <span class="s-empty__ico">${icon('search')}</span>
        <h3>No albums match.</h3>
        <p>Nothing fits ${aState.q.trim() ? `“${esc(aState.q.trim())}”` : 'these filters'}. Loosen the search or reset the filters.</p>
        <div class="s-empty__actions"><button type="button" class="sbtn sbtn--ghost" data-action="clear-lib">${icon('x')}<span>Clear filters</span></button></div>
      </div>`;
      return;
    }
    resultsEl.innerHTML = `<div class="s-table-wrap">
      <table class="s-table s-table--lib">
        <thead>
          <tr>
            <th scope="col">Album</th>
            <th scope="col" class="col-cat">Category</th>
            <th scope="col" class="col-date">Shoot date</th>
            <th scope="col" class="num col-frames">Frames</th>
            <th scope="col" class="col-layout">Layout</th>
            <th scope="col">Status</th>
            <th scope="col"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>${list.map(rowHTML).join('')}</tbody>
      </table>
    </div>
    <p class="s-lib__count">Showing <b>${list.length}</b> of ${plural(total, 'album')}${aState.q.trim() ? ` · matching “${esc(aState.q.trim())}”` : ''}</p>`;
  }

  function renderAll() {
    renderStatus();
    renderCats();
    renderResults();
  }

  statusEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-status]');
    if (!btn) return;
    aState.status = btn.dataset.status;
    renderStatus();
    renderResults();
    statusEl.querySelector(`[data-status="${btn.dataset.status}"]`)?.focus();
  });
  searchEl.value = aState.q;
  searchEl.addEventListener(
    'input',
    debounce(() => {
      aState.q = searchEl.value;
      renderResults();
    }, 130)
  );
  catEl.addEventListener('change', () => {
    aState.cat = catEl.value;
    renderResults();
  });
  sortEl.value = aState.sort;
  sortEl.addEventListener('change', () => {
    aState.sort = sortEl.value;
    renderResults();
  });

  shellEl.addEventListener('click', async (e) => {
    const del = e.target.closest('[data-delete]');
    if (del) {
      const album = store.getAlbum(del.dataset.delete);
      if (!album) return;
      const n = frameCount(album.id);
      const ok = await confirmDialog({
        title: `Delete “${album.title}”?`,
        body: `${plural(n, 'frame')} and the album itself will be removed from this browser. If it was published, its Gallery link stops working. This can’t be undone.`,
        confirmLabel: 'Delete album',
        danger: true,
      });
      if (!ok) return;
      try {
        await store.deleteAlbum(album.id);
        ctx.refresh({ keepScroll: true });
        toast(`Deleted “${album.title}”`);
      } catch (err) {
        console.error(err);
        toast('Couldn’t delete the album — try again', 'error');
      }
      return;
    }
    const act = e.target.closest('[data-action]')?.dataset.action;
    if (act === 'clear-lib') {
      aState.q = '';
      aState.status = 'all';
      aState.cat = 'all';
      searchEl.value = '';
      renderAll();
    } else if (act === 'restore-samples') {
      try {
        const added = await store.restoreSampleAlbums();
        ctx.refresh({ keepScroll: true });
        toast(`Restored ${plural(added.albums, 'sample album')}`);
      } catch (err) {
        console.error(err);
        toast('Couldn’t restore the samples', 'error');
      }
    }
  });

  renderAll();
  return cleanupChrome;
}
