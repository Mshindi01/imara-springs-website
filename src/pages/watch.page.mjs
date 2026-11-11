// @ts-check
/*
 * Watch (/watch/): CONTENT §3 "Watch". There is no church-wide sermon feed: each
 * branch shares its own Sunday messages, so this page is a chooser → /locations/<slug>/#sermons.
 */
import { html } from '../lib/html.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { locationCard } from '../partials/cards.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { watch } = ctx.data;
  return { title: watch.meta.title, description: watch.meta.description, modules: ['read-out'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { watch } = ctx.data;
  return html`${pageHero({
      eyebrow: watch.eyebrow,
      title: watch.title,
      lead: watch.text,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Watch' }],
    })}
    <section class="section watch-chooser" aria-labelledby="watch-branches-title">
      <div class="container">
        <h2 class="sr-only" id="watch-branches-title">Branches</h2>
        <ul class="watch-chooser__cards" role="list" data-reveal-stagger>
          ${ctx.data.locations.branches.map(
            (b) => html`<li>${locationCard(ctx, b, { more: watch.cardMore, href: `/locations/${b.slug}/#sermons`, badge: 'play' })}</li>`
          )}
        </ul>
      </div>
    </section>`;
}
