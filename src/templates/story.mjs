// @ts-check
/**
 * Generated story pages: /stories/<slug>/ from stories.json, in the full-page reading
 * layout (templates/article.mjs renderArticle): a photo or video hero, the testimony in
 * blocks (paragraph · pull quote · image · YouTube), a photo gallery, a way back.
 * Only stories shared WITH PERMISSION (approved: true) are published, plus clearly-
 * labelled samples (layout previews). Children are never named. See location.mjs for
 * the template contract.
 */
import { stripDraft } from '../lib/format.mjs';
import { renderArticle } from './article.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').GeneratedPage} GeneratedPage */

/**
 * @param {BuildContext} ctx
 * @returns {GeneratedPage[]}
 */
export function routes(ctx) {
  return /** @type {any[]} */ (ctx.data.stories.stories)
    .filter((s) => s.approved || s.sample)
    .map((s) => ({
      route: `/stories/${s.slug}/`,
      meta: { title: s.title, description: stripDraft(s.summary).slice(0, 158), modules: ['read-out', 'facade', 'lightbox', 'bg-video'], bodyClass: 'page-article' },
      render: (/** @type {BuildContext} */ c) =>
        renderArticle(
          c,
          {
            slug: s.slug,
            kind: 'update',
            id: s.slug,
            title: s.title,
            date: s.date,
            branch: s.branch ?? 'all',
            ministry: null,
            summary: s.summary,
            media: s.media ?? s.photo ?? null,
            photos: s.photos ?? [],
            body: s.body ?? String(s.body ?? '').split(/\n{2,}/).filter(Boolean).map((/** @type {string} */ text) => ({ type: 'p', text })),
            sample: Boolean(s.sample),
          },
          { kindLabel: s.kind ?? 'Story', back: { label: 'Stories & Socials', href: '/stories/' } }
        ),
    }));
}
