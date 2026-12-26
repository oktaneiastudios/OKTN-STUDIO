// OKTN — Studio Settings: appearance for the whole site (mode + theme presets).

import { esc, icon } from '../lib/util.js';
import { toast } from '../lib/ui.js';
import { studioSidebar, studioTopbar, wireStudioChrome } from './studio-chrome.js';
import { getTheme, setMode, setPreset, PRESETS, DEFAULT_THEME } from '../lib/theme.js';

const modeCard = (id, name, note) => `
  <label class="set-mode__opt" for="set-mode-${id}">
    <input type="radio" name="set-mode" id="set-mode-${id}" value="${id}">
    <span class="set-mode__body">
      <span class="set-prev set-prev--${id}" aria-hidden="true">
        <span class="set-prev__bar"></span>
        <span class="set-prev__big"></span>
        <span class="set-prev__row"><i></i><i></i><i></i></span>
        <span class="set-prev__dot"></span>
      </span>
      <span class="set-mode__txt">
        <strong>${name}</strong>
        <small>${note}</small>
      </span>
      <span class="set-radio" aria-hidden="true"></span>
    </span>
  </label>`;

const presetCard = (p) => `
  <button type="button" class="set-preset" data-set-preset="${esc(p.id)}" aria-pressed="false">
    <span class="set-preset__swatches" aria-hidden="true">
      ${p.swatches.map((c) => `<i style="background:${esc(c)}"></i>`).join('')}
    </span>
    <span class="set-preset__txt">
      <strong>${esc(p.name)}</strong>
      <small>${esc(p.note)}</small>
    </span>
    <span class="set-preset__check" aria-hidden="true">${icon('check')}</span>
  </button>`;

export function mountSettings(root, _params, ctx) {
  root.innerHTML = `
  <div class="s-shell">
    ${studioSidebar('settings')}
    <div class="s-frame">
      ${studioTopbar('Settings')}
      <main class="s-main" id="main">
        <header class="s-page-head">
          <div>
            <p class="s-eyebrow">Preferences · applies everywhere</p>
            <h1 class="s-title">Settings</h1>
            <p class="s-sub">Light or Dark, and the colour preset behind it. One choice restyles both the Gallery showcase and this Studio — the toggle is also in each top bar.</p>
          </div>
          <div class="s-page-head__actions">
            <a class="sbtn sbtn--ghost" href="#/">${icon('layout')}<span>View gallery</span></a>
          </div>
        </header>

        <section class="s-card set-card" aria-labelledby="set-h-appearance">
          <div class="s-card__head">
            <div class="s-card__title">
              <span class="s-step">01</span>
              <div>
                <h2 id="set-h-appearance">Appearance</h2>
                <p class="s-card__sub">Mode sets the room. Presets set the accent, tints and paper tone. Photos always keep their colour.</p>
              </div>
            </div>
            <span class="set-current" id="set-current"><i aria-hidden="true"></i><span>Light · Oktaneia Paper</span></span>
          </div>

          <fieldset class="set-block">
            <legend class="s-label">Mode</legend>
            <div class="set-modes">
              ${modeCard('light', 'Light', 'Warm paper, ink and acid yellow — the Gallery’s editorial room, used in Studio too.')}
              ${modeCard('dark', 'Dark', 'True monochrome: ink-black panels, paper-white type and a grayscale accent.')}
            </div>
          </fieldset>

          <div class="set-block">
            <div class="set-block__head">
              <h3 class="s-label">Theme presets</h3>
              <span class="s-chip s-chip--quiet">Works in Light &amp; Dark</span>
            </div>
            <div class="set-presets" role="group" aria-label="Theme presets">
              ${PRESETS.map(presetCard).join('')}
              <div class="set-preset set-preset--soon" aria-disabled="true">
                <span class="set-preset__swatches set-preset__swatches--soon" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="set-preset__txt">
                  <strong>Custom palette <span class="set-soon">Soon</span></strong>
                  <small>Pick your own accent and surface colours. Reserved for a future release.</small>
                </span>
              </div>
            </div>
          </div>

          <div class="set-foot">
            <p class="set-foot__note"><i aria-hidden="true"></i>Saved to this browser and applied before the first paint, so there’s no flash on reload.</p>
            <button type="button" class="sbtn sbtn--ghost sbtn--sm" id="set-reset">${icon('rotate')}<span>Reset to defaults</span></button>
          </div>
        </section>

        <div class="set-grid">
          <section class="s-card" aria-labelledby="set-h-switch">
            <div class="s-card__title"><span class="s-step">02</span><h2 id="set-h-switch">Where the switch lives</h2></div>
            <ul class="set-notes">
              <li><strong>Gallery top bar</strong><span>The pill toggles Light / Dark from any public page.</span></li>
              <li><strong>Studio top bar</strong><span>Same switch, beside the Gallery link on every Studio screen.</span></li>
              <li><strong>Right here</strong><span>Choose a mode and a preset; changes apply live across the site.</span></li>
            </ul>
          </section>
          <section class="s-card" aria-labelledby="set-h-presets">
            <div class="s-card__title"><span class="s-step">03</span><h2 id="set-h-presets">What a preset changes</h2></div>
            <ul class="set-notes">
              <li><strong>Surfaces</strong><span>Paper tones in Light, neutral blacks in Dark.</span></li>
              <li><strong>Ink</strong><span>Type, borders and shading stay high-contrast in every preset.</span></li>
              <li><strong>Accent</strong><span>Selection, chips, focus and emphasis — swapped as one token.</span></li>
            </ul>
          </section>
        </div>
      </main>
    </div>
  </div>`;

  const cleanupChrome = wireStudioChrome(root);

  const paint = () => {
    const theme = getTheme();
    root.querySelectorAll('input[name="set-mode"]').forEach((input) => {
      input.checked = input.value === theme.mode;
    });
    root.querySelectorAll('[data-set-preset]').forEach((btn) => {
      const on = btn.dataset.setPreset === theme.preset;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    const presetName = PRESETS.find((p) => p.id === theme.preset)?.name || 'Oktaneia Paper';
    const cur = root.querySelector('#set-current span');
    if (cur) cur.textContent = `${theme.mode === 'dark' ? 'Dark' : 'Light'} · ${presetName}`;
  };

  const onChange = (e) => {
    if (e.target?.name === 'set-mode') {
      const t = setMode(e.target.value);
      paint();
      toast(`${t.mode === 'dark' ? 'Dark' : 'Light'} mode on — applied site-wide`);
    }
  };
  const onClick = (e) => {
    const preset = e.target.closest('[data-set-preset]');
    if (preset) {
      const t = setPreset(preset.dataset.setPreset);
      paint();
      const name = PRESETS.find((p) => p.id === t.preset)?.name || 'preset';
      toast(`${name} applied — ${t.mode === 'dark' ? 'Dark' : 'Light'} mode`);
      return;
    }
    if (e.target.closest('#set-reset')) {
      const t = { ...DEFAULT_THEME };
      setMode(t.mode);
      setPreset(t.preset);
      paint();
      toast('Back to Light · Oktaneia Paper');
    }
  };
  root.addEventListener('change', onChange);
  root.addEventListener('click', onClick);
  const onTheme = () => paint();
  document.addEventListener('oktn:theme', onTheme);

  paint();
  return () => {
    cleanupChrome();
    root.removeEventListener('change', onChange);
    root.removeEventListener('click', onClick);
    document.removeEventListener('oktn:theme', onTheme);
  };
}
