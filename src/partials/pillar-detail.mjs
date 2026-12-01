// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url, asset } from '../lib/url.mjs';
import { isKnown, stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';
import { resolveImage } from './figure.mjs';
import { media } from './media.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').Pillar} Pillar */

/** Placeholder tiles for the round gallery until real photos arrive. */
const TILES = ['tile-blue', 'tile-accent', 'tile-teal', 'tile-sky'];

/**
 * The /pillars/ detail area: one <article id="<slug>"> per pillar.
 * Without JS they stack (deep links are plain anchors). With JS (html.js) they share
 * one grid cell, so the area is as tall as the tallest pillar and never jumps;
 * ui/pillar-details.js crossfades between them on `pillarchange`.
 * Needs the "pillar-details", "write-on" and "lightbox" modules.
 * @param {BuildContext} ctx
 */
export function pillarDetails(ctx) {
  const { pillars, page } = ctx.data.pillars;
  return html`<section class="section pillar-details" aria-label="The four pillars" data-pillar-details>
    <div class="container pillar-details__stack">
      ${pillars.map((p, i) => pillarDetail(ctx, p, page, i))}
    </div>
  </section>`;
}

/**
 * @param {BuildContext} ctx
 * @param {Pillar} p
 * @param {any} page  pillars.json "page"
 * @param {number} index
 */
function pillarDetail(ctx, p, page, index) {
  const active = index === 0;
  // Placeholder tiles in a different order per pillar, so each gallery looks its own.
  const photos = p.photos.length ? p.photos.slice(0, 4) : [...TILES.slice(index), ...TILES.slice(0, index)];
  const placeholder = !p.photos.length;
  const verse = isKnown(p.scripture.text) && isKnown(p.scripture.reference);
  return html`<article${attrs({
    class: ['pillar-detail', active && 'is-active'],
    id: p.slug,
    'data-pillar': p.slug,
    style: `--dot: var(--${p.color})`,
    'aria-labelledby': `${p.slug}-title`,
  })}>
    <div class="pillar-detail__grid">
      <div class="pillar-detail__text">
        <span class="pillar-detail__icon" aria-hidden="true">${icon(p.icon)}</span>
        <h2 class="pillar-detail__title" id="${p.slug}-title">
          <span class="pillar-detail__name">${p.name}:</span>
          <span class="pillar-detail__tagline script" data-write-on="manual">${stripDraft(p.tagline)}</span>
        </h2>
        <p class="pillar-detail__lead">${stripDraft(p.summary)}</p>
        ${isKnown(p.body) ? html`<p>${stripDraft(p.body)}</p>` : ''}
        ${verse
          ? html`<figure class="pillar-detail__verse">
              <blockquote><p>${p.scripture.text}</p></blockquote>
              <figcaption>${p.scripture.reference}</figcaption>
            </figure>`
          : html`<p class="pillar-detail__verse pillar-detail__verse--pending">${icon('book-open')} ${page.scripturePending}</p>`}
      </div>
      <ul class="pillar-gallery" role="list" aria-label="${p.name}: ${page.galleryLabel}">
        ${photos.map((key, n) => {
          const image = resolveImage(ctx, key);
          const alt = placeholder ? `${p.name}: photo coming soon` : image.alt;
          return html`<li class="pillar-gallery__item pillar-gallery__item--${n + 1}">
            <a class="pillar-gallery__link" href="${asset(image.src)}" data-lightbox="${p.slug}" data-caption="${alt}">
              ${media(ctx, key, { alt })}
              <span class="sr-only"> (view larger)</span>
            </a>
          </li>`;
        })}
      </ul>
    </div>

    ${p.ways.length
      ? html`<div class="pillar-ways">
          <h3 class="pillar-ways__title">${page.waysTitle}</h3>
          <ul class="pillar-ways__list" role="list">
            ${p.ways.slice(0, 3).map(
              (w) => html`<li class="way-step">
                <span class="way-step__bullet" aria-hidden="true"></span>
                <h4 class="way-step__title">${w.href ? html`<a class="card__link" href="${url(w.href)}">${stripDraft(w.title)}</a>` : stripDraft(w.title)}</h4>
                <p class="way-step__text">${stripDraft(w.body)}</p>
                ${w.href ? icon('arrow-right', { className: 'way-step__arrow' }) : ''}
              </li>`
            )}
          </ul>
        </div>`
      : ''}

    <div class="pill-cta">
      <div class="pill-cta__text">
        <p class="pill-cta__title">${page.cta.title}</p>
        <p>${stripDraft(page.cta.text)}</p>
      </div>
      ${button({ label: page.cta.label, href: page.cta.href, variant: 'primary' })}
    </div>
  </article>`;
}
