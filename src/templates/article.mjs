// @ts-check
/**
 * Generated article pages: /news/<slug>/ for every announcement or ministry update that
 * has a body (lib/data.mjs articles()). A full-screen reading layout:
 *   hero: the article's media (a photo, or a YouTube video playing silently after
 *         consent; partials/media.mjs) under a deep veil, chips, title, date
 *   body: blocks, in order: paragraph · image (with caption) · YouTube (click-to-load)
 *   gallery: the update's photos (lightbox), then a way back
 * In Part C the same blocks come from the CMS block editor. See location.mjs for the
 * template contract.
 */
import { html } from '../lib/html.mjs';
import { asset } from '../lib/url.mjs';
import { formatDate, isoDate, stripDraft } from '../lib/format.mjs';
import { articles } from '../lib/data.mjs';
import { youtubeId } from '../lib/youtube.mjs';
import { icon } from '../partials/icon.mjs';
import { arrowLink } from '../partials/button.mjs';
import { img, resolveImage } from '../partials/figure.mjs';
import { media } from '../partials/media.mjs';
import { videoFacade } from '../partials/video-facade.mjs';
import { lightbox } from '../partials/dialog.mjs';
import { breadcrumbs } from '../partials/ui.mjs';
import { readOut } from '../partials/word-reveal.mjs';
import { sampleLabels } from '../lib/samples.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').GeneratedPage} GeneratedPage */
/** @typedef {import('../lib/data.mjs').Article} Article */

/**
 * @param {BuildContext} ctx
 * @returns {GeneratedPage[]}
 */
export function routes(ctx) {
  return articles(ctx).map((a) => ({
    route: `/news/${a.slug}/`,
    meta: {
      title: a.title,
      description: stripDraft(a.summary).slice(0, 158),
      modules: ['read-out', 'facade', 'lightbox'],
      bodyClass: 'page-article',
    },
    render: (/** @type {BuildContext} */ c) => renderArticle(c, a),
  }));
}

/** @param {BuildContext} ctx @param {string} slug */
function branchName(ctx, slug) {
  if (slug === 'all') return 'All locations';
  return ctx.data.locations.branches.find((b) => b.slug === slug)?.name ?? slug;
}

/** @param {BuildContext} ctx @param {string | null | undefined} ministry */
function ministryName(ctx, ministry) {
  if (!ministry) return '';
  const m = /** @type {any[]} */ (ctx.data.ministries.ministries).find((x) => x.slug === ministry || x.kind === ministry);
  return m?.name ?? ministry.charAt(0).toUpperCase() + ministry.slice(1);
}

/**
 * The full-page reading layout, shared by ministry updates and stories (templates/story.mjs).
 * @param {BuildContext} ctx @param {Article} a
 * @param {{ kindLabel?: string, back?: { label: string, href: string } }} [opts]
 */
export function renderArticle(ctx, a, opts = {}) {
  const back = opts.back ?? (a.kind === 'update' ? { label: 'More from our ministries', href: '/ministries/' } : { label: "What's happening", href: '/events/' });
  const kindLabel = opts.kindLabel ?? (a.kind === 'update' ? 'Ministry update' : 'Announcement');
  const gallery = a.photos.filter((p) => p !== a.media);
  return html`<article class="article" aria-labelledby="article-title">
    <header class="article-hero">
      ${a.media ? html`<div class="article-hero__media">${media(ctx, a.media, { decorative: true, eager: true })}</div>` : ''}
      <div class="container article-hero__inner">
        ${breadcrumbs([{ label: 'Home', href: '/' }, { label: back.label, href: back.href }, { label: a.title }])}
        <p class="article-hero__chips">
          ${a.sample && sampleLabels() ? html`<span class="chip chip--sample">Sample</span>` : ''}
          <span class="chip chip--on-dark">${kindLabel}</span>
          ${a.ministry ? html`<span class="chip chip--on-dark">${ministryName(ctx, a.ministry)}</span>` : ''}
          <span class="chip chip--on-dark">${icon('map-pin')}${branchName(ctx, a.branch)}</span>
        </p>
        ${readOut('h1', stripDraft(a.title), { id: 'article-title', className: 'article-hero__title' })}
        <p class="article-hero__date">${icon('calendar')}<time datetime="${isoDate(a.date)}">${formatDate(a.date)}</time></p>
      </div>
    </header>

    <div class="section article-body">
      <div class="container container--narrow article-body__inner">
        ${a.summary ? html`<p class="article-body__lead">${stripDraft(a.summary)}</p>` : ''}
        ${a.body.map((block) => {
          if (block.type === 'image') return html`<figure class="article-figure">
            ${img(ctx, block.image, { decorative: !block.caption, alt: block.caption ?? '', sizes: '(min-width: 760px) 720px, 100vw' })}
            ${block.caption ? html`<figcaption>${block.caption}</figcaption>` : ''}
          </figure>`;
          if (block.type === 'quote') {
            const q = /** @type {any} */ (block);
            return html`<blockquote class="article-quote"><p>${stripDraft(q.text)}</p>${q.cite ? html`<footer>${q.cite}</footer>` : ''}</blockquote>`;
          }
          if (block.type === 'youtube') {
            const id = youtubeId(block.url);
            return id ? html`<div class="article-video">${videoFacade(ctx, { videoId: id, title: block.title ?? a.title })}</div>` : '';
          }
          return html`<p>${stripDraft(block.text)}</p>`;
        })}

        ${gallery.length
          ? html`<section class="article-gallery" aria-labelledby="gallery-title">
              <h2 class="article-gallery__title" id="gallery-title">Photos</h2>
              <ul class="article-gallery__grid" role="list">
                ${gallery.map((key) => {
                  const image = resolveImage(ctx, key);
                  return html`<li>
                    <a class="article-gallery__item" href="${asset(image.src)}" data-lightbox="article" data-caption="${image.alt}">
                      ${img(ctx, key, { alt: image.alt, sizes: '(min-width: 760px) 240px, 50vw' })}
                    </a>
                  </li>`;
                })}
              </ul>
            </section>`
          : ''}

        <p class="article-body__back">${arrowLink({ label: back.label, href: back.href })}</p>
      </div>
    </div>
  </article>
  ${gallery.length ? lightbox() : ''}`;
}

