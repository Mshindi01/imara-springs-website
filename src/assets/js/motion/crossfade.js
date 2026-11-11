// @ts-check
/**
 * crossfade.js: a dissolve between two stacked layers (opacity, --ease-in-out, 1.2s).
 * The container holds two layers; the visible one has .is-front (CSS gives it opacity 1,
 * the other 0). Used by the pillars-circle photo ring and the motion lab.
 */
import { ease, ms, prefersReduced } from './tokens.js';

/**
 * Prepare the hidden layer, then dissolve to it.
 * @param {HTMLElement} container
 * @param {(back: HTMLElement) => void | Promise<void>} prepare  e.g. set the next image
 * @param {{ duration?: number, selector?: string }} [opts]
 */
export async function dissolve(container, prepare, { duration, selector = ':scope > *' } = {}) {
  const layers = /** @type {HTMLElement[]} */ ([...container.querySelectorAll(selector)]);
  const front = layers.find((l) => l.classList.contains('is-front')) ?? layers[0];
  const back = layers.find((l) => l !== front);
  if (!front || !back) return;

  // Settle anything still running (quick repeated changes).
  [front, back].forEach((l) => l.getAnimations().forEach((a) => a.finish()));
  await prepare(back);

  front.classList.remove('is-front');
  back.classList.add('is-front');
  if (prefersReduced()) return;

  const time = duration ?? ms('--dur-slow', 1200);
  const easing = ease('in-out');
  await Promise.all([
    back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time, easing }).finished,
    front.animate([{ opacity: 1 }, { opacity: 0 }], { duration: time, easing }).finished,
  ]).catch(() => {});
}

/**
 * Set an <img> source and wait until it can paint without a flash.
 * @param {HTMLImageElement} img @param {string} src
 */
export async function loadImage(img, src) {
  if (img.getAttribute('src') !== src) img.src = src;
  try {
    await img.decode();
  } catch {
    /* paint anyway */
  }
}

export function init() {
  /* library module: nothing to wire up */
}
