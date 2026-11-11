// @ts-check
/**
 * dialog.js: small modals on native <dialog> (partials/dialog.mjs "modal").
 * Buttons with data-dialog-open="<id>" open them (they stay hidden until now); the
 * inline fallback text (data-dialog-fallback="<id>") hides once the button works.
 * Esc, the close button and a click on the backdrop close it; focus returns to the opener.
 */
import { ease, prefersReduced } from '../motion/tokens.js';

export function init() {
  document.querySelectorAll('button[data-dialog-open]').forEach((el) => {
    const opener = /** @type {HTMLButtonElement} */ (el);
    const dialog = /** @type {HTMLDialogElement | null} */ (document.getElementById(opener.dataset.dialogOpen ?? ''));
    if (!dialog || typeof dialog.showModal !== 'function') return;

    opener.hidden = false;
    document.querySelectorAll(`[data-dialog-fallback="${CSS.escape(dialog.id)}"]`).forEach((f) => ((/** @type {HTMLElement} */ (f)).hidden = true));

    opener.addEventListener('click', () => {
      dialog.addEventListener('close', () => opener.focus(), { once: true });
      dialog.showModal();
      if (!prefersReduced()) {
        dialog.animate(
          [
            { opacity: 0, transform: 'translateY(12px) scale(.98)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 350, easing: ease('out') }
        );
      }
    });

    if (dialog.dataset.wired) return;
    dialog.dataset.wired = '1';
    dialog.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
  });
}
