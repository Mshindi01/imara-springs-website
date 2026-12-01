// @ts-check
/*
 * I'm New (/im-new/): CONTENT §3 "I'm New". The destination of every Get Connected
 * button and the ONLY page with the ChurchTrac connect card (tools/check.mjs enforces it).
 * No "New here?" band here (the layout skips it on this route).
 */
import { html } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { stripDraft } from '../lib/format.mjs';
import { icon } from '../partials/icon.mjs';
import { button } from '../partials/button.mjs';

import { media } from '../partials/media.mjs';
import { readOut } from '../partials/word-reveal.mjs';
import { scriptLine } from '../partials/script-line.mjs';
import { carousel } from '../partials/carousel.mjs';
import { newsletterForm } from '../partials/forms.mjs';
import { pillarDeco } from '../partials/pillar-circle.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.imnew;
  return { title: m.title, description: m.description, bodyClass: 'page-anchored', modules: ['read-out', 'write-on', 'carousel', 'forms'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { hero, firstSunday, connect, locations } = ctx.data.imnew;
  const cardUrl = ctx.site.connectCardUrl;

  /** The connect-card link (new tab, rel=noopener, a hidden "opens in a new tab"). @param {string} label @param {'primary' | 'on-dark'} [variant] */
  const connectButton = (label, variant = 'primary') => button({ label, href: cardUrl, external: true, variant });

  const [arrive, worship, kids, stay] = firstSunday.slides;
  const slides = [
    html`<div class="fs-slide fs-slide--overlay">
      ${media(ctx, arrive.image, { decorative: true })}
      <div class="fs-slide__text">
        <p class="eyebrow eyebrow--on-dark">${arrive.eyebrow}</p>
        <h3 class="fs-slide__title">${arrive.title}</h3>
        <p>${stripDraft(arrive.text)}</p>
      </div>
    </div>`,
    html`<div class="fs-slide fs-slide--split">
      <div class="fs-slide__text">
        <p class="eyebrow">${worship.eyebrow}</p>
        <h3 class="fs-slide__title">${worship.title}</h3>
        <p>${stripDraft(worship.text)}</p>
      </div>
      <div class="fs-slide__media">${media(ctx, worship.image, { decorative: true })}</div>
    </div>`,
    html`<div class="fs-slide fs-slide--split fs-slide--reverse">
      <div class="fs-slide__text">
        <p class="eyebrow">${kids.eyebrow}</p>
        <h3 class="fs-slide__title">${kids.title}</h3>
        <p>${stripDraft(kids.text)}</p>
      </div>
      <div class="fs-slide__media">${media(ctx, kids.image, { decorative: true })}</div>
    </div>`,
    html`<div class="fs-slide fs-slide--deep">
      <span class="fs-slide__orbit" aria-hidden="true"></span>
      <p class="eyebrow eyebrow--on-dark">${stay.eyebrow}</p>
      <h3 class="fs-slide__title">${stay.title}</h3>
      <p>${stay.text}</p>
      <p>${connectButton(stay.button)}</p>
    </div>`,
  ];

  return html`<section class="section section--clip new-hero" aria-labelledby="new-title">
      <div class="container new-hero__grid">
        <div class="new-hero__text stack">
          <p class="eyebrow">${hero.eyebrow}</p>
          ${readOut('h1', hero.title, { id: 'new-title', className: 'new-hero__title' })}
          <p class="new-hero__welcome">${stripDraft(hero.welcome)}</p>
          ${scriptLine(hero.signature, { className: 'new-hero__signature', delay: 700 })}
          <div class="new-hero__buttons">
            ${button({ label: ctx.site.cta.primary.label, href: '#connect', variant: 'primary', iconName: 'arrow-down' })}
            ${button({ label: 'Find a location', href: '/locations/', variant: 'outline' })}
          </div>
        </div>
        <div class="new-hero__photo">
          ${pillarDeco()}
          <div class="new-hero__circle">${media(ctx, hero.image, { eager: true })}</div>
        </div>
      </div>
    </section>

    <section class="section section--mist first-sunday" aria-labelledby="first-sunday-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">${firstSunday.eyebrow}</p>
          <h2 id="first-sunday-title">${firstSunday.title}</h2>
        </div>
        ${carousel({ id: 'first-sunday-carousel', label: firstSunday.eyebrow, mode: 'fade', slides })}
      </div>
    </section>

    <section class="section new-connect" id="connect" aria-labelledby="connect-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">${connect.eyebrow}</p>
          <h2 id="connect-title">${connect.title}</h2>
        </div>
        <div class="new-connect__grid">
          <div class="connect-card" data-reveal>
            <span class="connect-card__icon" aria-hidden="true">${icon('sparkles')}</span>
            <h3 class="connect-card__title">${connect.card.title}</h3>
            <p>${stripDraft(connect.card.text)}</p>
            <p>${connectButton(connect.card.button)}</p>
            <p class="connect-card__note">${icon('info')} ${connect.card.note}</p>
          </div>
          <div data-reveal style="--i: 1">
            ${newsletterForm({
              id: 'welcome-emails',
              title: connect.emails.title,
              text: stripDraft(connect.emails.text),
              headingTag: 'h3',
              successMessage: connect.emails.successMessage,
            })}
          </div>
        </div>
      </div>
    </section>

    <section class="section section--mist new-locations" aria-labelledby="new-locations-title">
      <div class="container new-locations__strip" data-reveal>
        <div>
          <h2 id="new-locations-title" class="new-locations__title">${locations.title}</h2>
          <p class="muted">${locations.text}</p>
        </div>
        <ul class="new-locations__list" role="list">
          ${ctx.data.locations.branches.map(
            (b) => html`<li><a class="new-locations__link" href="${url(`/locations/${b.slug}/`)}">${icon('map-pin')}<span>${b.name}</span>${icon('arrow-right')}</a></li>`
          )}
        </ul>
      </div>
    </section>`;
}
