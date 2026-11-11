// @ts-check
/**
 * read-out.js: key headlines, verses and short statements "read out" word by word.
 * Each word fades 0 → 1, rises 6px and un-blurs (4px → 0), ~55ms apart, capped at 1.6s,
 * once, when 35% visible. data-read-out="line" reveals line by line instead.
 *
 * Accessibility: the original text is kept once for assistive tech (a .sr-only copy);
 * the animated words are aria-hidden. Punctuation stays attached to its word, and
 * words wrap naturally. In line mode, lines are re-measured on resize (debounced)
 * without re-animating anything already shown.
 */
import { onceVisible } from './tokens.js';

// Each element finishes within 1.6s: the last word starts by CAP and takes
// --dur-base (600ms) to land. Long headlines tighten the step instead of slowing down.
const STEP = 55;
const CAP = 1000;
const LINE_STEP = 140;

/** @type {WeakMap<HTMLElement, { words: HTMLElement[], text: string }>} */
const state = new WeakMap();

/** Split an element's text into word spans (once). @param {HTMLElement} el */
function split(el) {
  if (state.has(el)) return /** @type {{ words: HTMLElement[], text: string }} */ (state.get(el));
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  visual.className = 'ro-visual';
  /** @type {HTMLElement[]} */
  const words = [];
  text.split(' ').forEach((word, i) => {
    if (i > 0) visual.append(' ');
    const span = document.createElement('span');
    span.className = 'ro-word';
    span.textContent = word;
    visual.append(span);
    words.push(span);
  });
  const copy = document.createElement('span');
  copy.className = 'sr-only';
  copy.textContent = text;
  el.replaceChildren(copy, visual);
  const s = { words, text };
  state.set(el, s);
  return s;
}

/** Delays: per word, or per measured line. @param {HTMLElement} el @param {HTMLElement[]} words */
function setDelays(el, words) {
  if (el.dataset.readOut === 'line') {
    let line = -1;
    let top = -Infinity;
    for (const w of words) {
      if (w.offsetTop > top + 2) {
        line += 1;
        top = w.offsetTop;
      }
      w.style.setProperty('--d', `${Math.min(line * LINE_STEP, CAP)}ms`);
    }
    return;
  }
  const step = Math.min(STEP, CAP / Math.max(words.length - 1, 1));
  words.forEach((w, i) => w.style.setProperty('--d', `${Math.round(i * step)}ms`));
}

/**
 * Prepare one element (split + hide words) and read it out when visible.
 * @param {HTMLElement} el
 * @param {{ immediate?: boolean }} [opts]
 */
export function readOut(el, { immediate = false } = {}) {
  const { words } = split(el);
  setDelays(el, words);
  el.classList.add('ro-ready');
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-read')));
  if (immediate) go();
  else onceVisible(el, go, 0.35);

  if (el.dataset.readOut === 'line' && 'ResizeObserver' in window && !el.dataset.roObserved) {
    el.dataset.roObserved = '1';
    /** @type {number | undefined} */
    let timer;
    let width = el.clientWidth;
    new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      clearTimeout(timer);
      // Re-measure lines; words already shown stay shown (no re-animation).
      timer = window.setTimeout(() => setDelays(el, words), 150);
    }).observe(el);
  }
}

/** Replay (motion lab). @param {HTMLElement} el */
export function replay(el) {
  el.classList.remove('is-read');
  readOut(el, { immediate: true });
}

/** @param {{ reducedMotion: boolean }} ctx */
export function init(ctx) {
  for (const el of document.querySelectorAll('[data-read-out]')) {
    if (!(el instanceof HTMLElement)) continue;
    // Reduced motion: text stays exactly as authored (marked done, so it stays visible
    // even if motion is switched back on later, e.g. by the styleguide toggle).
    if (ctx.reducedMotion || el.querySelector('a, button, input, select, textarea')) {
      el.classList.add('ro-ready', 'is-read'); // never hide interactive content
      continue;
    }
    readOut(el);
  }
}
