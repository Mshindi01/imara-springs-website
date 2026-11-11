// @ts-check
import { html } from '../lib/html.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * "New here? We'd love to meet you." + Start here → /im-new/.
 * The layout adds it to every page except /im-new/ (and pages with meta.newHere === false).
 * @param {BuildContext} ctx
 */
export function newHereBand(ctx) {
  const { newHere } = ctx.site.cta;
  return html`<aside class="new-here" aria-label="New here">
    <div class="container">
      <div class="new-here__card" data-reveal>
        <span class="new-here__icon" aria-hidden="true">${icon('sparkles')}</span>
        <p class="new-here__text">${newHere.text}</p>
        ${button({ label: newHere.label, href: newHere.href, variant: 'secondary' })}
      </div>
    </div>
  </aside>`;
}
