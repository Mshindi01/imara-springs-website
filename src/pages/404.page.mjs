// @ts-check
import { html } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @type {import('../lib/types.mjs').PageMeta} */
export const meta = {
  title: 'Page not found',
  description: "We couldn't find that page. Head back home to find your way around Imara Springs Life Chapel.",
  noindex: true,
};

/** @param {BuildContext} ctx */
export function render(ctx) {
  return html`
    <section class="section">
      <div class="container--narrow stack stack--lg">
        <p class="eyebrow">Error 404</p>
        <h1>We couldn't find that page.</h1>
        <p class="muted">The link may be old, or the page may have moved. Let's get you back on track.</p>
        <p><a href="${url('/')}">Go to the ${ctx.site.shortName} home page</a></p>
      </div>
    </section>
  `;
}
