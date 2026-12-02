// @ts-check
/*
 * Stories & Socials (/stories/): CONTENT §3, Mariners-style. There can be many stories:
 * the FEATURED ones (featured: true, newest first, at most MAX_FEATURED; or the newest few)
 * sit in a carousel; the rest are cards underneath (the first GRID, then "See more
 * stories" opens the others). Approved stories only (shared with permission), plus
 * labelled samples. Then
 * the socials PER LOCATION (there are no church-wide accounts): chips switch between the
 * branches (buttons share the row: 1 = full width, 2 = halves…; none = a note), and a
 * feed area. The feed will be a click-to-load embed (PRIVACY §2)
 * once the accounts are confirmed; until then it says so.
 */
import { html } from '../../lib/html.mjs';
import { stripDraft } from '../../lib/format.mjs';
import { icon } from '../../partials/icon.mjs';
import { img } from '../../partials/figure.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { storyCard } from '../../partials/cards.mjs';
import { chips } from '../../partials/ui.mjs';
import { carousel } from '../../partials/carousel.mjs';
import { socialAccounts, socialButtons } from '../../partials/social-buttons.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */

const MAX_FEATURED = 5;
const GRID = 6;

const TILES = ['tile-blue', 'tile-accent', 'tile-teal', 'tile-deep', 'tile-sky', 'tile-blue'];

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = /** @type {any} */ (ctx.data.stories);
  return { title: m.title, description: m.description, modules: ['read-out', 'chips', 'carousel'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const data = /** @type {any} */ (ctx.data.stories);
  const stories = ctx.data.stories.stories
    .filter((s) => s.approved || s.sample)
    .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')));
  let featured = stories.filter((s) => s.featured).slice(0, MAX_FEATURED);
  if (!featured.length) featured = stories.slice(0, 3);
  const others = stories.filter((s) => !featured.includes(s));
  const branchOf = (/** @type {string | undefined} */ slug) => ctx.data.locations.branches.find((b) => b.slug === slug)?.name;
  const toCard = (/** @type {import('../../lib/types.mjs').Story} */ s) => ({
    title: s.title,
    summary: s.summary,
    href: `/stories/${s.slug}/`,
    image: s.photo ?? 'story',
    tag: [s.sample ? 'Sample' : '', s.kind ?? 'Story', branchOf(s.branch) ?? ''].filter(Boolean).join(' · '),
  });

  // Socials: each branch's own accounts (no church-wide ones; some branches have none).
  const groups = ctx.data.locations.branches.map((b) => ({ key: b.slug, name: b.name, accounts: socialAccounts(b.social) }));

  return html`${pageHero({
      eyebrow: data.page.eyebrow,
      title: data.intro.title,
      lead: data.intro.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Stories & Socials' }],
    })}

    <section class="section stories" aria-labelledby="stories-title">
      <div class="container">
        <h2 class="sr-only" id="stories-title">${data.page.featuredTitle}</h2>
        ${featured.length
          ? html`<div class="stories__featured" data-reveal>
              ${featured.length > 1
                ? carousel({ id: 'stories-carousel', label: data.page.featuredTitle, slides: featured.map((s) => storyCard(ctx, toCard(s))), className: 'stories-carousel' })
                : storyCard(ctx, toCard(featured[0]))}
            </div>
            ${others.length
              ? html`<div class="stories__more">
                  <h2 class="stories__more-title" data-reveal>${data.page.moreTitle}</h2>
                  <ul class="stories__grid" role="list" data-reveal-stagger>${others.slice(0, GRID).map((s) => html`<li>${storyCard(ctx, toCard(s))}</li>`)}</ul>
                  ${others.length > GRID
                    ? html`<details class="stories__rest">
                        <summary class="btn btn--outline">${data.page.seeMore} (${others.length - GRID})${icon('chevron-down')}</summary>
                        <ul class="stories__grid" role="list">${others.slice(GRID).map((s) => html`<li>${storyCard(ctx, toCard(s))}</li>`)}</ul>
                      </details>`
                    : ''}
                </div>`
              : ''}`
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
        ${chips({
          label: 'Show the accounts of',
          key: 'loc',
          target: '#social-panels',
          mode: 'swap',
          items: groups.map((g) => ({ value: g.key, label: g.name })),
        })}
        <div class="social-panels" id="social-panels" data-stack>
          ${groups.map(
            (g) => html`<section class="social-panel" data-filter-item data-loc="${g.key}" aria-labelledby="social-${g.key}">
              <h3 class="social-panel__title" id="social-${g.key}">${g.name}</h3>
              ${g.accounts.length
                ? socialButtons(g.accounts)
                : html`<p class="social-panel__none">${icon('info')} ${data.page.socialsNone.replace('{branch}', g.name)}</p>`}
              ${g.accounts.some((a) => a.sample) ? html`<p class="people-note">${icon('info')} ${data.page.socialsSamplesNote}</p>` : ''}
            </section>`
          )}
        </div>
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
