// @ts-check
/**
 * consent.js: the cookie prompt and settings (partials/consent.mjs), on every page.
 *  - First visit: a small card slides up from the bottom: Accept · Decline · Cookie settings.
 *  - Settings: a native <dialog> with a switch per category (Essential always on;
 *    Videos & maps; Analytics, not used yet and disabled).
 *  - Any [data-cookie-settings] button (footer, /cookies/) reopens the settings.
 * Nothing third-party loads before a choice; Decline keeps everything click-to-load.
 * Without JS: no prompt, and embeds stay click-to-load (fully private).
 */
import { getConsent, setConsent } from './consent-state.js';
import { ease, prefersReduced } from '../motion/tokens.js';

export function init() {
  const card = /** @type {HTMLElement | null} */ (document.querySelector('[data-consent]'));
  const dialog = /** @type {HTMLDialogElement | null} */ (document.getElementById('cookie-settings'));
  if (!card || !dialog) return;
  const media = /** @type {HTMLInputElement} */ (dialog.querySelector('[name="consent-media"]'));

  const show = () => {
    card.hidden = false;
    if (!prefersReduced()) {
      card.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: ease('out') });
    }
  };
  const hide = () => {
    if (card.hidden) return;
    if (prefersReduced()) {
      card.hidden = true;
      return;
    }
    card
      .animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px)' }], { duration: 300, easing: ease('out') })
      .finished.then(() => (card.hidden = true), () => (card.hidden = true));
  };
  /** @param {boolean} allowMedia */
  const choose = (allowMedia) => {
    setConsent({ media: allowMedia });
    hide();
  };
  const openSettings = () => {
    media.checked = Boolean(getConsent()?.media);
    dialog.showModal();
  };

  card.querySelector('[data-consent-accept]')?.addEventListener('click', () => choose(true));
  card.querySelector('[data-consent-decline]')?.addEventListener('click', () => choose(false));
  card.querySelector('[data-consent-settings]')?.addEventListener('click', openSettings);

  dialog.querySelector('[data-consent-save]')?.addEventListener('click', () => {
    choose(media.checked);
    dialog.close();
  });
  dialog.querySelector('[data-consent-accept-all]')?.addEventListener('click', () => {
    media.checked = true;
    choose(true);
    dialog.close();
  });
  dialog.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());

  document.querySelectorAll('[data-cookie-settings]').forEach((el) => {
    const button = /** @type {HTMLButtonElement} */ (el);
    button.hidden = false;
    button.addEventListener('click', openSettings);
  });

  if (!getConsent()) show();
}
