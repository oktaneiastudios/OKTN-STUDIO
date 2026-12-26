// OKTN — theme engine. Light / Dark applies everywhere; presets swap the accent palette.
// Stored under 'oktn-theme' and mirrored onto <html data-theme data-preset>.

import { icon } from './util.js';

export const STORAGE_KEY = 'oktn-theme';
export const MODES = ['light', 'dark'];
export const PRESETS = [
  {
    id: 'paper',
    name: 'Oktaneia Paper',
    note: 'Warm paper, ink and acid yellow. In Dark it becomes pure monochrome.',
    swatches: ['#f2eee4', '#0e0e0c', '#efe03c'],
  },
  {
    id: 'ember',
    name: 'Ember',
    note: 'Warm sand with a vermilion accent.',
    swatches: ['#f4ece3', '#17100c', '#ff7a45'],
  },
  {
    id: 'tide',
    name: 'Tide',
    note: 'Sea-glass paper with a cool cyan accent.',
    swatches: ['#eef0ea', '#0a1416', '#5fd2e3'],
  },
  {
    id: 'bloom',
    name: 'Bloom',
    note: 'Soft orchid paper with a lilac-pink accent.',
    swatches: ['#f4edf2', '#170f15', '#ee93d6'],
  },
];
export const DEFAULT_THEME = { mode: 'light', preset: 'paper' };

function normalize(raw) {
  const mode = MODES.includes(raw?.mode) ? raw.mode : DEFAULT_THEME.mode;
  const preset = PRESETS.some((p) => p.id === raw?.preset) ? raw.preset : DEFAULT_THEME.preset;
  return { mode, preset };
}

export function getTheme() {
  const el = document.documentElement;
  return normalize({ mode: el.dataset.theme, preset: el.dataset.preset });
}

function readSaved() {
  try {
    return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
  } catch {
    return { ...DEFAULT_THEME };
  }
}

function paintAttrs(theme) {
  const el = document.documentElement;
  el.dataset.theme = theme.mode;
  el.dataset.preset = theme.preset;
  // Keep the browser chrome in step with the surface colour.
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const paper = getComputedStyle(el).getPropertyValue('--paper').trim();
    if (paper) meta.setAttribute('content', paper);
  }
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    const dark = theme.mode === 'dark';
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', String(dark));
    const txt = btn.querySelector('.mode-toggle__label');
    if (txt) txt.textContent = dark ? 'Dark' : 'Light';
  });
}

export function applyTheme(partial = {}, { persist = true, announce = false } = {}) {
  const theme = normalize({ ...getTheme(), ...partial });
  paintAttrs(theme);
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
    } catch {
      /* private mode — theme still applies for this visit */
    }
  }
  if (announce) {
    document.dispatchEvent(new CustomEvent('oktn:theme', { detail: theme }));
  }
  return theme;
}

export function setMode(mode) {
  return applyTheme({ mode: MODES.includes(mode) ? mode : 'light' }, { announce: true });
}

export function setPreset(preset) {
  return applyTheme({ preset: PRESETS.some((p) => p.id === preset) ? preset : 'paper' }, { announce: true });
}

export function toggleMode() {
  return setMode(getTheme().mode === 'dark' ? 'light' : 'dark');
}

/** Single-button theme switch used in the Gallery top bar and Studio chrome. */
export function themeToggleHTML({ compact = false } = {}) {
  const { mode } = getTheme();
  const dark = mode === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return `<button type="button" class="mode-toggle${compact ? ' mode-toggle--compact' : ''}" data-theme-toggle aria-pressed="${dark}" aria-label="${label}" title="${label}">
    <span class="mode-toggle__track" aria-hidden="true">
      <span class="mode-toggle__ico mode-toggle__ico--sun">${icon('sun')}</span>
      <span class="mode-toggle__ico mode-toggle__ico--moon">${icon('moon')}</span>
      <span class="mode-toggle__thumb"></span>
    </span>
    <span class="mode-toggle__label">${dark ? 'Dark' : 'Light'}</span>
  </button>`;
}

let started = false;
export function initTheme() {
  const theme = applyTheme(readSaved(), { persist: false });
  if (started) return theme;
  started = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[data-theme-toggle]');
    if (!btn) return;
    toggleMode();
  });
  // Keep multiple open tabs in step.
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) applyTheme(readSaved(), { persist: false, announce: true });
  });
  return theme;
}
