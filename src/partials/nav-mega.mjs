// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { stripDraft, isKnown } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { arrowLink } from './button.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').NavItem} NavItem */

/**
 * The contents of a mega-panel (shared by the desktop panels and the mobile accordions).
 * @param {BuildContext} ctx
 * @param {NavItem} item
 * @param {{ compact?: boolean }} [opts] compact: the mobile menu version
 */
export function megaContent(ctx, item, { compact = false } = {}) {
  if (item.menu === 'locations') return locationsMenu(ctx, compact);
  if (item.menu === 'pillars') return pillarsMenu(ctx, compact);
  return linksMenu(ctx, item, compact);
}

/** @param {BuildContext} ctx @param {boolean} compact */
function locationsMenu(ctx, compact) {
  const { branches, family } = ctx.data.locations;
  if (compact) {
    return html`<ul class="mm-links" role="list">
      <li><a href="${url('/locations/')}">All locations</a></li>
      ${branches.map((b) => html`<li><a href="${url(`/locations/${b.slug}/`)}">${b.name}</a></li>`)}
      ${family.filter((f) => isKnown(f.url)).map((f) => html`<li><a href="${f.url}" target="_blank" rel="noopener">${f.name} ${icon('arrow-up-right')}<span class="sr-only"> (opens in a new tab)</span></a></li>`)}
    </ul>`;
  }
  return html`<div class="mega__grid mega__grid--locations">
    <div class="mega__intro">
      <p class="eyebrow">Locations</p>
      <p class="mega__title">${ctx.data.locations.intro.title}</p>
      ${arrowLink({ label: 'All locations', href: '/locations/' })}
    </div>
    <ul class="mega__cards" role="list">
      ${branches.map(
        (b) => html`<li>
          <a class="mega-card" href="${url(`/locations/${b.slug}/`)}">
            ${icon('map-pin', { className: 'mega-card__icon' })}
            <span class="mega-card__name">${b.name}</span>
            <span class="mega-card__meta">${isKnown(b.area) ? b.area : 'Times & details'}</span>
          </a>
        </li>`
      )}
    </ul>
    <ul class="mega__family" role="list">
      ${family.map((f) => html`<li>${familyLink(f)}</li>`)}
    </ul>
  </div>`;
}

/** @param {import('../lib/types.mjs').FamilyEntry} f */
function familyLink(f) {
  const body = html`<span class="mega-family__name">${f.name}</span><span class="mega-family__meta">${
    isKnown(f.url) ? html`Visit website ${icon('arrow-up-right')}` : 'Website coming soon'
  }</span>`;
  if (!isKnown(f.url)) return html`<div class="mega-family mega-family--${f.style}">${body}</div>`;
  return html`<a class="mega-family mega-family--${f.style}" href="${f.url}" target="_blank" rel="noopener">${body}<span class="sr-only"> (opens in a new tab)</span></a>`;
}

/** @param {BuildContext} ctx @param {boolean} compact */
function pillarsMenu(ctx, compact) {
  const { pillars, intro } = ctx.data.pillars;
  if (compact) {
    return html`<ul class="mm-links" role="list">
      <li><a href="${url('/pillars/')}">Our Pillars</a></li>
      ${pillars.map((p) => html`<li><a href="${url(`/pillars/#${p.slug}`)}"><span class="dot" style="--dot: var(--${p.color})"></span>${p.name}</a></li>`)}
    </ul>`;
  }
  return html`<div class="mega__grid mega__grid--pillars">
    <div class="mega__intro">
      <p class="eyebrow">Our Pillars</p>
      <p class="mega__title">${intro.title}</p>
      ${arrowLink({ label: 'Explore the pillars', href: '/pillars/' })}
    </div>
    <ul class="mega__pillars" role="list">
      ${pillars.map(
        (p) => html`<li>
          <a class="mega-pillar" href="${url(`/pillars/#${p.slug}`)}" style="--dot: var(--${p.color})">
            <span class="dot" aria-hidden="true"></span>
            <span class="mega-pillar__name">${p.name}</span>
            <span class="mega-pillar__tagline">${stripDraft(p.tagline)}</span>
          </a>
        </li>`
      )}
    </ul>
  </div>`;
}

/** @param {BuildContext} ctx @param {NavItem} item @param {boolean} compact */
function linksMenu(ctx, item, compact) {
  const links = [{ label: item.label === 'About' ? 'About us' : item.label, href: item.href }, ...(item.children ?? [])];
  if (compact) {
    return html`<ul class="mm-links" role="list">${links.map((l) => html`<li><a href="${url(l.href)}">${l.label}</a></li>`)}</ul>`;
  }
  return html`<div class="mega__grid mega__grid--links">
    <div class="mega__intro">
      <p class="eyebrow">${item.label}</p>
      <p class="mega__title">${ctx.site.name}</p>
      <p class="mega__text">Led by ${ctx.site.leadPastors.join(' and ')}.</p>
    </div>
    <ul class="mega__links" role="list">
      ${(item.children ?? []).map((l) => html`<li><a${attrs({ class: 'mega-link', href: url(l.href) })}>${l.label}${icon('arrow-right')}</a></li>`)}
    </ul>
  </div>`;
}
