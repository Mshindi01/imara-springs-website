// @ts-check
import { html, attrs } from '../lib/html.mjs';

/**
 * A headline, verse or short statement that "reads out" word by word (motion/read-out.js).
 * Plain text only (no links inside). Pages using it must declare the "read-out" module.
 *
 * @param {'h1' | 'h2' | 'h3' | 'p' | 'blockquote'} tag
 * @param {string} text
 * @param {{ mode?: 'word' | 'line', className?: string, id?: string }} [opts]
 */
export function readOut(tag, text, { mode = 'word', className, id } = {}) {
  const a = attrs({ id, class: className, 'data-read-out': mode === 'line' ? 'line' : '' });
  switch (tag) {
    case 'h1':
      return html`<h1${a}>${text}</h1>`;
    case 'h2':
      return html`<h2${a}>${text}</h2>`;
    case 'h3':
      return html`<h3${a}>${text}</h3>`;
    case 'blockquote':
      return html`<blockquote${a}>${text}</blockquote>`;
    default:
      return html`<p${a}>${text}</p>`;
  }
}
