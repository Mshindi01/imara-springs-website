// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { asset } from '../lib/url.mjs';

/**
 * An icon from the local sprite (assets/icons/sprite.svg, built by tools/build-icons.mjs).
 * Decorative by default; pass `label` when the icon is the only content of a control.
 * @param {string} name  e.g. 'arrow-right'
 * @param {{ label?: string, className?: string }} [options]
 */
export function icon(name, { label, className } = {}) {
  return html`<svg${attrs({
    class: ['icon', className],
    role: label ? 'img' : null,
    'aria-label': label ?? null,
    'aria-hidden': label ? null : 'true',
    focusable: 'false',
  })}><use href="${asset(`icons/sprite.svg#i-${name}`)}"></use></svg>`;
}
