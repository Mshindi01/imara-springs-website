// @ts-check
/**
 * lightbox.js: our own photo viewer on a native <dialog> (focus trap, Esc and focus
 * return come free). Links marked data-lightbox="<group>" open it; ←/→ and the
 * buttons move within the group; a click on the backdrop closes it.
 * Without JS the links simply open the image file.
 */
import { ease, prefersReduced } from '../motion/tokens.js';

export function init() {
  const dialog = /** @type {HTMLDialogElement | null} */ (document.getElementById('lightbox'));
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const frame = /** @type {HTMLElement} */ (dialog.querySelector('[data-lightbox-frame]'));
  const caption = /** @type {HTMLElement} */ (dialog.querySelector('[data-lightbox-caption]'));
  const count = /** @type {HTMLElement} */ (dialog.querySelector('[data-lightbox-count]'));
  const prevBtn = /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-lightbox-prev]'));
  const nextBtn = /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-lightbox-next]'));

  /** @type {HTMLAnchorElement[]} */
  let group = [];
  let index = 0;

  /** @param {number} i @param {boolean} [animate] */
  const show = (i, animate = true) => {
    index = (i + group.length) % group.length;
    const link = group[index];
    const thumb = link.querySelector('img');
    const image = document.createElement('img');
    image.className = 'lightbox__img';
    image.src = link.href;
    image.alt = thumb?.alt ?? '';
    if (thumb?.width) image.width = thumb.width;
    if (thumb?.height) image.height = thumb.height;
    frame.replaceChildren(image);
    caption.textContent = link.dataset.caption ?? '';
    count.textContent = group.length > 1 ? `${index + 1} of ${group.length}` : '';
    prevBtn.hidden = nextBtn.hidden = group.length < 2;
    if (animate && !prefersReduced()) {
      image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: ease('in-out') });
    }
  };

  document.addEventListener('click', (e) => {
    const ev = /** @type {MouseEvent} */ (e);
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const link = /** @type {HTMLAnchorElement | null} */ (/** @type {Element} */ (ev.target).closest?.('a[data-lightbox]'));
    if (!link) return;
    ev.preventDefault();
    group = /** @type {HTMLAnchorElement[]} */ ([...document.querySelectorAll(`a[data-lightbox="${CSS.escape(link.dataset.lightbox ?? '')}"]`)]);
    show(group.indexOf(link), false);
    dialog.addEventListener('close', () => link.focus(), { once: true });
    dialog.showModal();
    if (!prefersReduced()) {
      dialog.animate(
        [
          { opacity: 0, transform: 'scale(.97)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 350, easing: ease('out') }
      );
    }
  });

  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', (e) => {
    if (group.length < 2) return;
    if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
  });
  dialog.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
  // A click on the backdrop (the dialog element itself, outside the inner box) closes it.
  dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
  dialog.addEventListener('close', () => frame.replaceChildren());
}
