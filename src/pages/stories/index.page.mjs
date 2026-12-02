// @ts-check
/*
 * Stories & Socials (/stories/): CONTENT §3, Mariners-style. A featured story +
 * story cards (approved stories only, shared with permission, plus labelled samples), then
 * the socials PER LOCATION: chips switch between the church-wide accounts and each
 * branch's own (buttons share the row: 1 = full width, 2 = halves…; none = a note), and a
 * feed area. The feed will be a click-to-load embed (PRIVACY §2)
 * once the accounts are confirmed; until then it says so.
 */
import { html } from '../../lib/html.mjs';
import { isKnown, stripDraft } from '../../lib/format.mjs';
import { icon } from '../../partials/icon.mjs';
import { img } from '../../partials/figure.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { storyCard } from '../../partials/cards.mjs';
import { chips } from '../../partials/ui.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */

const TILES = ['tile-blue', 'tile-accent', 'tile-teal', 'tile-deep', 'tile-sky', 'tile-blue'];

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = /** @type {any} */ (ctx.data.stories);
  return { title: m.title, description: m.description, modules: ['read-out', 'chips'] };
}

const PLATFORM = /** @type {Record<string, string>} */ ({ youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook' });

/**
 * One account as a big button (they share the row: 1 = full width, 2 = halves, 3 = thirds).
 * Samples don't link anywhere.
 * @param {{ platform: string, url?: string, label?: string, handle?: string, sample?: boolean }} a
 */
function socialButton(a) {
  const name = a.label ?? PLATFORM[a.platform] ?? a.platform;
  const inner = html`<span class="social-button__icon" aria-hidden="true">${icon(a.platform)}</span>
    <span class="social-button__text">
      <span class="social-button__name">${name}</span>
      <span class="social-button__handle">${a.sample ? 'Sample' : a.handle ?? 'Follow us'}</span>
    </span>`;
  return html`<li>${
    a.sample || !isKnown(a.url)
      ? html`<span class="social-button social-button--${a.platform} is-sample">${inner}</span>`
      : html`<a class="social-button social-button--${a.platform}" href="${a.url}" target="_blank" rel="noopener">${inner}${icon('arrow-up-right', { className: 'social-button__go' })}<span class="sr-only"> (opens in a new tab)</span></a>`
  }</li>`;
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const data = /** @type {any} */ (ctx.data.stories);
  const stories = ctx.data.stories.stories.filter((s) => s.approved || /** @type {any} */ (s).sample);
  const [featured, ...others] = stories;
  const toCard = (/** @type {import('../../lib/types.mjs').Story} */ s) => ({
    title: s.title,
    summary: s.summary,
    href: `/stories/${s.slug}/`,
    image: s.photo ?? 'story',
    tag: `${s.sample ? 'Sample · ' : ''}${s.kind ?? 'Story'}`,
  });

  // Socials: the church-wide accounts, then each branch's own (some have none).
  const known = (/** @type {{ url?: string, sample?: boolean }} */ a) => isKnown(a.url) || a.sample;
  const groups = [
    { key: 'church', name: data.page.socialsChurch, accounts: ctx.site.social.filter(known) },
    ...ctx.data.locations.branches.map((b) => ({ key: b.slug, name: b.name, accounts: (b.social ?? []).filter(known) })),
  ];
  const anySample = groups.some((g) => g.accounts.some((a) => /** @type {any} */ (a).sample));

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
        ${chips({
          label: 'Show the accounts of',
          key: 'loc',
          target: '#social-panels',
          mode: 'swap',
          items: groups.map((g) => ({ value: g.key, label: g.key === 'church' ? 'Church-wide' : g.name })),
        })}
        <div class="social-panels" id="social-panels" data-stack>
          ${groups.map(
            (g) => html`<section class="social-panel" data-filter-item data-loc="${g.key}" aria-labelledby="social-${g.key}">
              <h3 class="social-panel__title" id="social-${g.key}">${g.name}</h3>
              ${g.accounts.length
                ? html`<ul class="social-buttons social-buttons--${Math.min(g.accounts.length, 4)}" role="list">
                    ${g.accounts.map((a) => socialButton(/** @type {any} */ (a)))}
                  </ul>`
                : html`<p class="social-panel__none">${icon('info')} ${g.key === 'church' ? data.page.socialsChurchNone : data.page.socialsNone.replace('{branch}', g.name)}</p>`}
            </section>`
          )}
        </div>
        ${anySample ? html`<p class="people-note">${icon('info')} ${data.page.socialsSamplesNote}</p>` : ''}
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
