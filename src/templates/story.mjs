// @ts-check
/**
 * Generated story pages: /stories/<slug>/ from stories.json. Approved stories only
 * (shared with the person's permission; children never named). See location.mjs
 * for the template contract.
 */
import { html } from '../lib/html.mjs';
import { stripDraft } from '../lib/format.mjs';
import { arrowLink } from '../partials/button.mjs';
import { figure } from '../partials/figure.mjs';
import { pageHero } from '../partials/page-hero.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').GeneratedPage} GeneratedPage */

/**
 * @param {BuildContext} ctx
 * @returns {GeneratedPage[]}
 */
export function routes(ctx) {
  return ctx.data.stories.stories
    .filter((s) => s.approved)
    .map((s) => ({
      route: `/stories/${s.slug}/`,
      meta: { title: s.title, description: stripDraft(s.summary).slice(0, 158), modules: ['read-out'] },
      render: (/** @type {BuildContext} */ c) => html`${pageHero({
          eyebrow: 'Story',
          title: s.title,
          lead: s.summary,
          crumbs: [{ label: 'Home', href: '/' }, { label: 'Stories', href: '/stories/' }, { label: s.title }],
        })}
        <section class="section story-detail" aria-label="The story">
          <div class="container container--narrow stack stack--lg">
            ${s.photo ? figure(c, s.photo, { className: 'story-detail__photo' }) : ''}
            ${String(s.body)
              .split(/\n{2,}/)
              .map((para) => html`<p>${para}</p>`)}
            <p>${arrowLink({ label: 'More stories', href: '/stories/' })}</p>
          </div>
        </section>`,
    }));
}
