// @ts-check
import { html, raw } from '../lib/html.mjs';
import { LOGOS } from './logo-data.mjs';

/** @typedef {keyof typeof LOGOS} LogoName */

/**
 * The official logo, inlined (no request; coloured by CSS tokens, see components/logo.css).
 * Path data comes from the brand kit via `npm run logos` (tools/build-logos.mjs).
 *   full colour: paths take --logo-blue / --logo-sky / --logo-green (the exact logo colours)
 *   mono:        every path takes currentColor (the white logo on dark backgrounds)
 * Decorative by default (the surrounding link carries the name); pass `label` to make it an image.
 *
 * @param {LogoName} name
 * @param {{ className?: string, mono?: boolean, label?: string }} [opts]
 */
export function logo(name, { className, mono = false, label } = {}) {
  const art = LOGOS[name];
  const cls = ['logo', `logo--${name}`, mono && 'logo--mono', className].filter(Boolean).join(' ');
  const a11y = label ? html` role="img" aria-label="${label}"` : html` aria-hidden="true"`;
  // Path data is trusted build output (digits and path commands only).
  // Each path also says which part it is (.logo__icon / .logo__text), so CSS can recolour
  // just the lettering, e.g. the home hero: colour icon, white text.
  const paths = art.paths.map((p) => `<path class="logo__${p.tone} logo__${p.part}" d="${p.d}"/>`).join('');
  return html`<svg class="${cls}" viewBox="${art.viewBox}" focusable="false"${a11y}>${raw(paths)}</svg>`;
}
