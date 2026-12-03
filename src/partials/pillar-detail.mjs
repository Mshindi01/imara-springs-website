// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { isKnown, stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').Pillar} Pillar */


/**
 * The /pillars/ panel beside the circle: one <article id="<slug>"> per pillar, the
 * active one expanded: the pamphlet wordmark + subtitle, the member's commitment, what
 * the pillar means (summary, paragraphs, steps), the verse, the ACTION buttons
 * (ChurchTrac / YouVersion links; editable in the CMS) and "Ways to take a next step".
 * Without JS they stack (deep links are plain anchors). With JS (html.js) they share
 * one grid cell; ui/pillar-details.js crossfades between them on `pillarchange`.
 * Needs the "pillar-details" module.
 * @param {BuildContext} ctx
 */
export function pillarDetails(ctx) {
  const { pillars, page } = ctx.data.pillars;
  return html`<div class="pillar-details" aria-label="Our ${pillars.length} pillars" role="region" data-pillar-details>
    <div class="pillar-details__stack">
      ${pillars.map((p, i) => pillarDetail(p, page, i))}
    </div>
  </div>`;
}

/**
 * @param {Pillar} p
 * @param {any} page  pillars.json "page"
 * @param {number} index
 */
function pillarDetail(p, page, index) {
  const verse = isKnown(p.scripture.text) && isKnown(p.scripture.reference);
  const reference = isKnown(p.scripture.reference) ? p.scripture.reference : '';
  return html`<article${attrs({
    class: ['pillar-detail', index === 0 && 'is-active'],
    id: p.slug,
    'data-pillar': p.slug,
    'aria-labelledby': `${p.slug}-title`,
  })}>
    <header class="pillar-detail__head">
      <h2 class="pillar-detail__name" id="${p.slug}-title">${p.name}</h2>
      <p class="pillar-detail__subtitle">${p.subtitle}</p>
    </header>

    <p class="pillar-detail__commitment"><span class="script">${p.commitment.tag}</span> ${p.commitment.text}</p>
    <p class="pillar-detail__lead">${stripDraft(p.summary)}</p>
    ${p.body.map((text) => html`<p>${stripDraft(text)}</p>`)}

    ${p.steps?.length
      ? html`<ol class="pillar-steps${p.steps.length > 5 ? ' pillar-steps--many' : ''}${p.stepsNumbered ? ' pillar-steps--numbered' : ''}" role="list">
          ${p.steps.map(
            (s, n) => html`<li class="pillar-step">
              <span class="pillar-step__n" aria-hidden="true">${p.stepsNumbered ? n + 1 : ''}</span>
              <span class="pillar-step__title">${s.title}</span>
              <span class="pillar-step__text">${s.text}</span>
            </li>`
          )}
        </ol>`
      : ''}

    ${verse
      ? html`<figure class="pillar-detail__verse">
          <blockquote><p>${p.scripture.text}</p></blockquote>
          <figcaption>${p.scripture.reference}</figcaption>
        </figure>`
      : reference
        ? html`<p class="pillar-detail__verse pillar-detail__verse--ref">${icon('book-open')} ${reference}</p>`
        : ''}

    ${p.actions.length
      ? html`<ul class="pillar-actions" role="list">
          ${p.actions.map((a, n) => {
            const variant = n === 0 ? 'primary' : 'outline';
            // No link yet (ChurchTrac links come later): a blank button that goes nowhere.
            if (!isKnown(a.href)) return html`<li><span class="btn btn--${variant} btn--blank">${a.label}</span></li>`;
            const external = /^https?:/.test(a.href);
            return html`<li>${button({ label: a.label, href: a.href, variant, external, iconName: external ? 'arrow-up-right' : 'arrow-right' })}</li>`;
          })}
        </ul>`
      : ''}

    ${p.ways.length
      ? html`<div class="pillar-ways">
          <h3 class="pillar-ways__title">${page.waysTitle}</h3>
          <ul class="pillar-ways__list" role="list">
            ${p.ways.slice(0, 3).map(
              (w) => html`<li class="way-step">
                <h4 class="way-step__title">${w.href ? html`<a class="card__link" href="${url(w.href)}">${stripDraft(w.title)}</a>` : stripDraft(w.title)}</h4>
                <p class="way-step__text">${stripDraft(w.body)}</p>
                ${w.href ? icon('arrow-right', { className: 'way-step__arrow' }) : ''}
              </li>`
            )}
          </ul>
        </div>`
      : ''}
  </article>`;
}

/** The shared "Ready for your next step?" band under the circle section. @param {any} page */
export function pillarCta(page) {
  return html`<div class="pill-cta">
    <div class="pill-cta__text">
      <p class="pill-cta__title">${page.cta.title}</p>
      <p>${stripDraft(page.cta.text)}</p>
    </div>
    ${button({ label: page.cta.label, href: page.cta.href, variant: 'primary' })}
  </div>`;
}
