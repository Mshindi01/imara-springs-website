// @ts-check
/*
 * Resources (/about/resources/): the church's documents as resource cards.
 * Until a PDF is added (resources.json "file"), its card says "Document coming soon".
 */
import { html } from '../../lib/html.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { resourceCard } from '../../partials/cards.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.resources;
  return { title: m.title, description: m.description, modules: ['read-out'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { page, resources } = ctx.data.resources;
  return html`${pageHero({
      eyebrow: page.eyebrow,
      title: page.title,
      lead: page.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'About', href: '/about/' }, { label: 'Resources' }],
    })}
    <section class="section resources" aria-labelledby="docs-title">
      <div class="container">
        <h2 class="sr-only" id="docs-title">Documents</h2>
        <ul class="resources__grid" role="list" data-reveal-stagger>
          ${resources.map((r) => html`<li>${resourceCard(r)}</li>`)}
        </ul>
      </div>
    </section>`;
}
