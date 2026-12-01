// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';
import { media } from './media.mjs';
import { readOut } from './word-reveal.mjs';
import { scriptLine } from './script-line.mjs';
import { tagline, isTagline } from './tagline.mjs';
import { logo as brandLogo } from './logo.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * @typedef {object} WayIn
 * @property {string} title
 * @property {string} href
 * @property {string} icon
 * @property {string} [text]
 * @property {'deep'} [style]
 */

/**
 * The hero: a deep-blue gradient over a photo, centred eyebrow + headline (read-out)
 * + the logo's "Fervent | Faithful | Fearless" lettering (write-on) + buttons, with the "ways in" cards overlapping its
 * bottom edge (Mariners). Needs the "read-out" and "write-on" modules.
 *
 * @param {BuildContext} ctx
 * @param {{ eyebrow: string, title: string, script?: string, buttons?: { label: string, href: string, variant?: any }[],
 *           image: string, waysIn?: WayIn[], headingTag?: 'h1' | 'h2', id?: string, settle?: boolean, withWays?: boolean, logo?: boolean }} props
 *   image: a photo key OR a YouTube link (partials/media.mjs: a silent background video after consent)
 *   logo: show the official stacked logo (white, centred) in place of the eyebrow (home)
 *   settle: the photo eases from 1.1 → 1.0 scale over 1.6s (CSS, --ease-out)
 *   withWays: leave room for ways-in cards rendered separately right after the hero
 */
export function hero(ctx, { eyebrow, title, script, buttons = [], image, waysIn = [], headingTag = 'h1', id = 'hero-title', settle = false, withWays = false, logo = false }) {
  return html`<section${attrs({ class: ['hero', (waysIn.length || withWays) && 'hero--with-ways', settle && 'hero--settle'], 'aria-labelledby': id })}>
    <div class="hero__media">${media(ctx, image, { decorative: true, eager: headingTag === 'h1' })}</div>
    <div class="container hero__content">
      ${logo
        ? brandLogo('stacked', { mono: true, label: ctx.site.name, className: 'hero__logo' })
        : html`<p class="eyebrow eyebrow--on-dark">${stripDraft(eyebrow)}</p>`}
      ${readOut(headingTag, stripDraft(title), { id, className: 'hero__title' })}
      ${script
        ? isTagline(script)
          ? tagline({ className: 'hero__tagline', delay: 500 })
          : scriptLine(script, { className: 'hero__script', flourish: true, delay: 500 })
        : ''}
      ${buttons.length
        ? html`<div class="hero__buttons">${buttons.map((b, i) =>
            button({ label: b.label, href: b.href, variant: b.variant === 'outline' || i > 0 ? 'outline-on-dark' : 'primary' })
          )}</div>`
        : ''}
    </div>
  </section>
  ${waysIn.length ? waysInCards(waysIn) : ''}`;
}

/**
 * The four "ways in" cards (I'm new · Find a location · Watch a sermon · Give).
 * @param {WayIn[]} items
 */
export function waysInCards(items) {
  return html`<nav class="ways-in" aria-label="Ways in">
    <div class="container">
      <ul class="ways-in__list" role="list" data-reveal-stagger>
        ${items.map(
          (w, i) => html`<li style="--i: ${i}">
            <a class="way-card${w.style === 'deep' ? ' way-card--deep' : ''}" href="${url(w.href)}">
              <span class="way-card__icon" aria-hidden="true">${icon(w.icon)}</span>
              <span class="way-card__title">${w.title}</span>
              ${w.text ? html`<span class="way-card__text">${w.text}</span>` : ''}
              ${icon('arrow-right', { className: 'way-card__arrow' })}
            </a>
          </li>`
        )}
      </ul>
    </div>
  </nav>`;
}
