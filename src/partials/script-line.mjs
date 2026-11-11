// @ts-check
import { html, attrs } from '../lib/html.mjs';

/**
 * A Pinyon Script accent that writes itself on (motion/write-on.js).
 * Plain text only, never under 26px, always readable: the text stays in the DOM.
 * Pages using it must declare the "write-on" module.
 *
 * @param {string} text
 * @param {{ tag?: 'p' | 'span' | 'div', className?: string, flourish?: boolean, delay?: number, id?: string, auto?: boolean }} [opts]
 *   auto: false → only written on when a script calls writeOn() (e.g. the pillars circle)
 */
export function scriptLine(text, { tag = 'p', className, flourish = false, delay, id, auto = true } = {}) {
  const a = attrs({
    id,
    class: ['script', className],
    'data-write-on': auto ? '' : 'manual',
    'data-flourish': flourish ? '' : null,
    'data-delay': delay ?? null,
  });
  if (tag === 'span') return html`<span${a}>${text}</span>`;
  if (tag === 'div') return html`<div${a}>${text}</div>`;
  return html`<p${a}>${text}</p>`;
}
