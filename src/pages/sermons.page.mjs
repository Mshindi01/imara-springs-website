// @ts-check
/*
 * Sermons (/sermons/; was /watch/, which redirects here): CONTENT §3 "Watch".
 * There is no church-wide sermon feed: each branch shares its own Sunday messages, so
 * this page is a chooser → /locations/<slug>/#sermons (only branches that have sermons yet).
 * "Join us live" appears ONLY while at least one branch has its live link set
 * (locations.json "live.url"; the CMS in Part C): one card per live branch → its #live player.
 */
import { html } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { liveOf, hasSermons } from '../lib/data.mjs';
import { icon } from '../partials/icon.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { locationCard } from '../partials/cards.mjs';
import { sampleLabels } from '../lib/samples.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { sermons } = ctx.data;
  return { title: sermons.meta.title, description: sermons.meta.description, modules: ['read-out'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { sermons } = ctx.data;
  const live = ctx.data.locations.branches.map((b) => ({ b, live: liveOf(b) })).filter((x) => x.live);

  return html`${pageHero({
      eyebrow: sermons.eyebrow,
      title: sermons.title,
      lead: sermons.text,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Sermons' }],
    })}
    ${live.length
      ? html`<section class="section section--mist live-now" aria-labelledby="live-now-title">
          <div class="container">
            <div class="section-head" data-reveal>
              <p class="eyebrow"><span class="live-badge live-badge--inline"><span class="live-badge__dot" aria-hidden="true"></span>Live</span> ${sermons.live.eyebrow}</p>
              <h2 id="live-now-title">${sermons.live.title}</h2>
              <p>${sermons.live.text}</p>
            </div>
            <ul class="live-now__list" role="list" data-reveal-stagger>
              ${live.map(
                ({ b, live: l }) => html`<li>
                  <a class="live-card" href="${url(`/locations/${b.slug}/#live`)}">
                    <span class="live-card__top">
                      <span class="live-badge"><span class="live-badge__dot" aria-hidden="true"></span>Live</span>
                      ${l?.sample && sampleLabels() ? html`<span class="chip chip--sample">Sample</span>` : ''}
                    </span>
                    <span class="live-card__branch">${b.name}</span>
                    <span class="live-card__title">${l?.title}</span>
                    <span class="live-card__cta">Join live ${icon('arrow-right')}</span>
                  </a>
                </li>`
              )}
            </ul>
          </div>
        </section>`
      : ''}
    <section class="section watch-chooser" aria-labelledby="watch-branches-title">
      <div class="container">
        <h2 class="sr-only" id="watch-branches-title">Branches</h2>
        <ul class="watch-chooser__cards" role="list" data-reveal-stagger>
          ${ctx.data.locations.branches.filter(hasSermons).map(
            (b) => html`<li>${locationCard(ctx, b, { more: sermons.cardMore, href: `/locations/${b.slug}/#sermons`, badge: 'play' })}</li>`
          )}
        </ul>
      </div>
    </section>`;
}
