// @ts-check
/**
 * The slim live preview beside a form: a sketch of the public page (sketches.js), redrawn
 * from the draft as you type. The part you're editing glows and its section is outlined.
 *
 * How the glow finds its part: every field wrapper carries data-key (form.js); form
 * sections carry data-sec (their data path). The focus key is "<sec>|<outermost key>"
 * (or just the key inside a collection item), and sketch parts list the keys they show
 * in data-part (space-separated).
 */
import * as store from './store.js';
import { h, icon, clear } from './dom.js';

/**
 * The focus key for an element inside `boundary`.
 * @param {HTMLElement} target @param {HTMLElement} boundary
 */
export function focusKey(target, boundary) {
  let key = null;
  let el = /** @type {HTMLElement | null} */ (target);
  while (el && el !== boundary) {
    if (el.dataset?.key) key = el.dataset.key;
    el = el.parentElement;
  }
  const sec = /** @type {HTMLElement | null} */ (target.closest('[data-sec]'));
  return key && sec?.dataset.sec !== undefined && boundary.contains(sec) ? `${sec.dataset.sec}|${key}` : key;
}

/**
 * Put a live sketch beside `content`.
 * @param {HTMLElement} content  the form
 * @param {{ title: string, draw: (focus: string | null) => HTMLElement }} o
 */
export function withPreview(content, o) {
  /** @type {string | null} */
  let focus = null;
  let queued = false;
  const host = h('div', { class: 's-preview__host' });
  const redraw = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (!host.isConnected && host.childElementCount) return;
      const sketch = o.draw(focus);
      if (focus) {
        sketch.querySelectorAll(`[data-part~="${CSS.escape(focus)}"]`).forEach((p) => {
          p.classList.add('is-focus');
          p.closest('.mp__sec')?.classList.add('is-active');
        });
      }
      clear(host).append(sketch);
      /** @type {HTMLElement | null} */ (host.querySelector('.is-focus'))?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  };
  content.addEventListener('focusin', (e) => {
    focus = focusKey(/** @type {HTMLElement} */ (e.target), content);
    redraw();
  });
  content.addEventListener('input', redraw);
  content.addEventListener('change', redraw);
  store.onChange(redraw);
  redraw();

  const fold = h(
    'details',
    { class: 's-preview__fold', open: !matchMedia('(max-width: 1099px)').matches || null },
    h('summary', { class: 's-preview__title' }, icon('eye'), o.title),
    h('p', { class: 's-preview__hint', text: 'A sketch of the page, as you type. The part you’re editing glows.' }),
    host
  );
  return h('div', { class: 's-split' }, h('aside', { class: 's-preview', 'aria-label': o.title }, fold), content);
}
