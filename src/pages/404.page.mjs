// @ts-check
import { html } from '../lib/html.mjs';
import { button } from '../partials/button.mjs';
import { pillarDeco } from '../partials/pillar-circle.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @type {import('../lib/types.mjs').PageMeta} */
export const meta = {
  title: 'Page not found',
  description: "We couldn't find that page. Head back home, find a location or get connected with Imara Springs Life Chapel.",
  noindex: true,
};

/** @param {BuildContext} ctx */
export function render(ctx) {
  return html`<section class="section section--clip not-found" aria-labelledby="nf-title">
    <div class="container not-found__inner">
      ${pillarDeco()}
      <p class="eyebrow">Error 404</p>
      <h1 id="nf-title" class="not-found__title">Looks like you've wandered off the path.</h1>
      <p class="not-found__text">The link may be old, or the page may have moved. Let's get you back on track.</p>
      <div class="cluster not-found__links">
        ${button({ label: 'Home', href: '/', variant: 'outline', iconName: 'home' })}
        ${button({ label: 'Locations', href: '/locations/', variant: 'outline', iconName: 'map-pin' })}
        ${button({ label: ctx.site.cta.primary.label, href: ctx.site.cta.primary.href, variant: 'primary' })}
      </div>
    </div>
  </section>`;
}
