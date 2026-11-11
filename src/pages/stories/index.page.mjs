// @ts-check
/*
 * Stories & Socials (/stories/): CONTENT §3, Mariners-style. A featured story +
 * story cards (approved stories only, shared with permission), then the socials:
 * platform cards and a feed area. The feed will be a click-to-load embed (PRIVACY §2)
 * once the accounts are confirmed; until then it says so.
 */
import { html } from '../../lib/html.mjs';
import { isKnown, stripDraft } from '../../lib/format.mjs';
import { icon } from '../../partials/icon.mjs';
import { img } from '../../partials/figure.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { storyCard } from '../../partials/cards.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */

const TILES = ['tile-blue', 'tile-accent', 'tile-teal', 'tile-deep', 'tile-sky', 'tile-blue'];

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = /** @type {any} */ (ctx.data.stories);
  return { title: m.title, description: m.description, modules: ['read-out'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const data = /** @type {any} */ (ctx.data.stories);
  const stories = ctx.data.stories.stories.filter((s) => s.approved);
  const [featured, ...others] = stories;
  const toCard = (/** @type {import('../../lib/types.mjs').Story} */ s) => ({ title: s.title, summary: s.summary, href: `/stories/${s.slug}/`, image: s.photo ?? 'story', tag: 'Story' });

  return html`${pageHero({
      eyebrow: data.page.eyebrow,
      title: data.intro.title,
      lead: data.intro.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Stories & Socials' }],
    })}

    <section class="section stories" aria-labelledby="stories-title">
      <div class="container">
        <h2 class="sr-only" id="stories-title">Stories</h2>
        ${featured
          ? html`<div class="stories__featured" data-reveal>${storyCard(ctx, toCard(featured))}</div>
              ${others.length ? html`<ul class="stories__grid" role="list" data-reveal-stagger>${others.map((s) => html`<li>${storyCard(ctx, toCard(s))}</li>`)}</ul>` : ''}`
          : html`<p class="branch-pending">${icon('heart')} ${data.page.pending}</p>`}
      </div>
    </section>

    <section class="section section--mist socials" aria-labelledby="socials-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">Socials</p>
          <h2 id="socials-title">${data.page.socialsTitle}</h2>
          <p>${data.page.socialsText}</p>
        </div>
        <ul class="socials__cards" role="list" data-reveal-stagger>
          ${ctx.site.social.map((s) => {
            const live = isKnown(s.url);
            return html`<li>
              <article class="card social-card social-card--${s.platform}">
                <span class="social-card__icon" aria-hidden="true">${icon(s.platform)}</span>
                <h3 class="card__title">${live
                  ? html`<a class="card__link" href="${s.url}" target="_blank" rel="noopener">${s.label}<span class="sr-only"> (opens in a new tab)</span></a>`
                  : s.label}</h3>
                <p class="card__more" aria-hidden="${live ? 'true' : 'false'}">${live ? html`Follow us ${icon('arrow-up-right')}` : 'Link coming soon'}</p>
              </article>
            </li>`;
          })}
        </ul>
        <div class="feed-facade" data-reveal>
          <ul class="feed-facade__tiles" role="list" aria-hidden="true">
            ${TILES.map((t) => html`<li>${img(ctx, t, { decorative: true })}</li>`)}
          </ul>
          <div class="feed-facade__note">
            <h3 class="feed-facade__title">${data.page.feedTitle}</h3>
            <p>${stripDraft(data.page.feedPending)}</p>
          </div>
        </div>
      </div>
    </section>`;
}
