// OKTN — toasts + confirm dialog (shared by both rooms).
import { esc, icon } from './util.js';

export function toast(message, tone = 'ok', ms) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast${tone === 'error' ? ' is-error' : ''}`;
  el.textContent = message;
  root.appendChild(el);
  while (root.children.length > 3) root.firstElementChild.remove();
  const ttl = typeof ms === 'number' ? ms : tone === 'error' ? 5200 : 3600;
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 220);
  }, ttl);
}

/** Native <dialog> confirm. Resolves true when confirmed. */
export function confirmDialog({ title, body = '', confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    const dlg = document.createElement('dialog');
    dlg.className = 'confirm';
    dlg.setAttribute('aria-labelledby', 'confirm-title');
    dlg.innerHTML = `
      <form method="dialog" class="confirm__card">
        <p class="confirm__eyebrow">${icon('info')}<span>${danger ? 'Hold on' : 'One thing'}</span></p>
        <h2 class="confirm__title" id="confirm-title">${esc(title)}</h2>
        ${body ? `<p class="confirm__body">${esc(body)}</p>` : ''}
        <div class="confirm__actions">
          <button class="cbtn cbtn--line" value="cancel" type="submit">${esc(cancelLabel)}</button>
          <button class="cbtn ${danger ? 'cbtn--danger' : 'cbtn--em'}" value="ok" type="submit">${esc(confirmLabel)}</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('close', () => {
      resolve(dlg.returnValue === 'ok');
      dlg.remove();
    });
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) {
        dlg.returnValue = 'cancel';
        dlg.close();
      }
    });
    dlg.showModal();
    dlg.querySelector('[value="cancel"]')?.focus();
  });
}
