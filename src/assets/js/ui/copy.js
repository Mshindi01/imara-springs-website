// @ts-check
/**
 * copy.js: "Copy" buttons next to paybill numbers (partials/giving.mjs). The buttons are
 * hidden until this runs (and only shown when the Clipboard API exists); the number is
 * always plain text. Feedback: the label turns into "Copied" for 2s, announced politely.
 */
export function init() {
  if (!navigator.clipboard?.writeText) return;
  const live = document.createElement('p');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  document.body.append(live);

  document.querySelectorAll('button[data-copy]').forEach((el) => {
    const button = /** @type {HTMLButtonElement} */ (el);
    const text = button.querySelector('.paybill__copy-text');
    button.hidden = false;
    /** @type {number | undefined} */
    let timer;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '');
        button.classList.add('is-copied');
        if (text) text.textContent = 'Copied';
        live.textContent = `Copied ${button.dataset.copy}`;
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          button.classList.remove('is-copied');
          if (text) text.textContent = 'Copy';
          live.textContent = '';
        }, 2000);
      } catch {
        live.textContent = 'Copying failed. Please copy the number by hand.';
      }
    });
  });
}
