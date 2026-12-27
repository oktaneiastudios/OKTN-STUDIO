// OKTN — Studio chrome: sidebar + top bar (shared by all Studio routes).
import { store } from '../lib/store.js';
import { esc, icon } from '../lib/util.js';
import { themeToggleHTML } from '../lib/theme.js';
import { SITE } from '../data/site-config.js';

export function studioSidebar(active = 'dashboard') {
  const stats = store.getStats();
  const item = (id, href, ico, label, extra = '') => `
      <a class="s-nav__link${active === id ? ' is-active' : ''}" href="${href}" ${active === id ? 'aria-current="page"' : ''}>
        <span class="s-nav__ico">${icon(ico)}</span><span class="s-nav__txt">${label}</span>${extra}
      </a>`;
  return `
  <aside class="s-side" id="s-side" aria-label="Studio navigation">
    <a class="s-brand" href="#/" aria-label="${SITE.name} — open the gallery">
      <img class="s-brand__mark" src="assets/brand/oktn-mark.svg" width="34" height="34" alt="">
      <span class="s-brand__txt"><strong>${SITE.name}</strong><small>Studio</small></span>
    </a>
    <nav class="s-nav" aria-label="Studio sections">
      <p class="s-nav__label">Workspace</p>
      ${item('dashboard', '#/studio', 'dashboard', 'Overview')}
      ${item('albums', '#/studio/albums', 'albums', 'Albums', `<span class="s-nav__badge">${stats.total}</span>`)}
      ${item('new', '#/studio/new', 'plus', 'New shoot', `<span class="s-nav__kbd" aria-hidden="true">N</span>`)}
      <p class="s-nav__label">Site</p>
      ${item('settings', '#/studio/settings', 'settings', 'Settings')}
      <a class="s-nav__link" href="#/"><span class="s-nav__ico">${icon('layout')}</span><span class="s-nav__txt">View gallery</span><span class="s-nav__ext">${icon('arrow-up-right')}</span></a>
    </nav>
    <div class="s-side__foot">
      <span class="s-avatar" aria-hidden="true">OK</span>
      <span class="s-side__user"><strong>${esc(SITE.fullName)}</strong><small>${stats.total} albums · local-first</small></span>
    </div>
  </aside>`;
}

export function studioTopbar(crumb = 'Overview') {
  return `
  <header class="s-top">
    <button type="button" class="s-top__menu" data-action="toggle-side" aria-label="Toggle Studio navigation" aria-controls="s-side" aria-expanded="false">${icon('menu')}</button>
    <p class="s-crumbs">${icon('sliders')}<span>Studio</span><span class="s-crumbs__sep" aria-hidden="true">/</span><strong>${esc(crumb)}</strong></p>
    <div class="s-top__right">
      <span class="s-saved"><i aria-hidden="true"></i>Saved in this browser</span>
      ${themeToggleHTML({ compact: true })}
      <a class="s-top__gallery" href="#/">${icon('layout')}<span>Gallery</span></a>
    </div>
  </header>`;
}

/** Wire mobile sidebar toggle + scrim inside a freshly rendered Studio root. Returns cleanup. */
export function wireStudioChrome(root) {
  const shell = root.querySelector('.s-shell');
  const side = root.querySelector('#s-side');
  if (!shell || !side) return () => {};
  let scrim = null;

  const setOpen = (open) => {
    shell.classList.toggle('is-nav-open', open);
    root.querySelector('[data-action="toggle-side"]')?.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('s-nav-locked', open && window.matchMedia('(max-width: 1020px)').matches);
    if (open && !scrim) {
      scrim = document.createElement('button');
      scrim.type = 'button';
      scrim.className = 's-scrim';
      scrim.setAttribute('aria-label', 'Close navigation');
      scrim.addEventListener('click', () => setOpen(false));
      shell.appendChild(scrim);
    }
    if (!open && scrim) {
      scrim.remove();
      scrim = null;
    }
  };

  const onClick = (e) => {
    if (e.target.closest('[data-action="toggle-side"]')) {
      setOpen(!shell.classList.contains('is-nav-open'));
    } else if (e.target.closest('.s-nav__link')) {
      setOpen(false);
    }
  };
  const onKey = (e) => {
    if (e.key === 'Escape' && shell.classList.contains('is-nav-open')) setOpen(false);
  };
  shell.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);

  // Close the mobile drawer if the viewport grows into desktop.
  const mq = window.matchMedia('(max-width: 1020px)');
  const onMq = () => {
    if (!mq.matches) setOpen(false);
  };
  mq.addEventListener?.('change', onMq);

  return () => {
    shell.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
    mq.removeEventListener?.('change', onMq);
    document.documentElement.classList.remove('s-nav-locked');
    scrim?.remove();
  };
}
