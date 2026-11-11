// @ts-check
/**
 * styleguide.js: the motion lab replay buttons and the reduced-motion toggle.
 *   <button data-replay="read-out|write-on|reveal" data-target="#id">
 *   <button data-crossfade-next data-target="#id">
 *   <button data-motion-toggle aria-pressed="false">
 */
import { replay as replayReadOut } from '../motion/read-out.js';
import { replay as replayWriteOn } from '../motion/write-on.js';
import { replay as replayReveal } from '../motion/reveal.js';
import { dissolve } from '../motion/crossfade.js';

export function init() {
  const log = document.querySelector('[data-pillarchange-log]');
  document.addEventListener('pillarchange', (e) => {
    const d = /** @type {CustomEvent} */ (e).detail;
    if (log) log.textContent = `${d.name} (index ${d.index}, ${d.user ? 'picked by you' : 'automatic'})`;
  });

  document.addEventListener('click', (e) => {
    const button = /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (e.target).closest('[data-replay], [data-crossfade-next], [data-motion-toggle]'));
    if (!button) return;

    if (button.hasAttribute('data-motion-toggle')) {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(on));
      document.dispatchEvent(new CustomEvent('motion-override', { detail: on ? true : null }));
      return;
    }

    const target = /** @type {HTMLElement | null} */ (document.querySelector(button.dataset.target ?? ''));
    if (!target) return;

    if (button.hasAttribute('data-crossfade-next')) {
      dissolve(target, () => {}, { selector: ':scope > .sg-xf__layer' });
      return;
    }

    const kind = button.dataset.replay;
    const els = /** @type {HTMLElement[]} */ (target.matches(`[data-${kind}]`) ? [target] : [...target.querySelectorAll(`[data-${kind}]`)]);
    if (kind === 'reveal') {
      const groups = target.matches('[data-reveal-stagger]') ? [target] : [...target.querySelectorAll('[data-reveal-stagger], [data-reveal]')];
      groups.forEach((g) => replayReveal(g));
      return;
    }
    els.forEach((el) => (kind === 'read-out' ? replayReadOut(el) : replayWriteOn(el)));
  });
}
