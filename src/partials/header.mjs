// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';
import { megaContent } from './nav-mega.mjs';
import { logo } from './logo.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').NavItem} NavItem */

/**
 * The official long logo (icon + ImaraSprings + LIFE CHAPEL), linking home.
 * Full colour on white; `brand--on-dark` renders it in mono white (mobile menu).
 * @param {BuildContext} ctx
 * @param {{ className?: string }} [opts]
 */
export function brand(ctx, { className } = {}) {
  const onDark = Boolean(className?.includes('brand--on-dark'));
  return html`<a class="${['brand', className].filter(Boolean).join(' ')}" href="${url('/')}">
    ${logo('long', { className: 'brand__logo', mono: onDark })}
    <span class="sr-only">${ctx.site.name}, home</span>
  </a>`;
}

/**
 * Is this nav item the current section?
 * @param {string} route @param {string} href
 */
function isCurrent(route, href) {
  const path = href.split('#')[0];
  return path !== '/' && route.startsWith(path);
}

/** @param {BuildContext} ctx */
export function header(ctx) {
  const { site } = ctx;
  return html`<header class="site-header" data-header>
  <div class="container site-header__bar">
    ${brand(ctx)}
    <nav class="site-nav" aria-label="Main">
      <ul class="site-nav__list" role="list">
        ${site.nav.map((item) => navItem(ctx, item))}
      </ul>
    </nav>
    <div class="site-header__actions">
      ${button({ label: site.cta.give.label, href: site.cta.give.href, variant: 'outline', size: 'sm', iconName: 'heart', className: 'site-header__give' })}
      ${button({ label: site.cta.primary.label, href: site.cta.primary.href, variant: 'primary', size: 'sm', className: 'site-header__connect' })}
      <a class="menu-toggle menu-toggle--link" href="#footer-nav">${icon('menu')}<span>Menu</span></a>
      <button class="menu-toggle menu-toggle--button" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="mobile-menu" hidden>${icon('menu')}<span>Menu</span></button>
    </div>
  </div>
  ${mobileMenu(ctx)}
</header>
<div class="nav-scrim" aria-hidden="true"></div>`;
}

/** @param {BuildContext} ctx @param {NavItem} item */
function navItem(ctx, item) {
  const hasPanel = Boolean(item.menu || item.children?.length);
  const current = isCurrent(ctx.route, item.href);
  const id = `mega-${item.label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return html`<li${attrs({ class: ['site-nav__item', hasPanel && 'has-panel'], 'data-menu-item': hasPanel ? '' : null })}>
    <a${attrs({ class: 'site-nav__link', href: url(item.href), 'aria-current': current ? 'page' : null })}>${item.label}</a>
    ${hasPanel
      ? html`<button class="site-nav__toggle" type="button" aria-expanded="false" aria-controls="${id}" hidden>
          <span class="sr-only">${item.label} menu</span>${icon('chevron-down')}
        </button>
        <div class="mega" id="${id}" hidden>
          <div class="container">${megaContent(ctx, item)}</div>
        </div>`
      : ''}
  </li>`;
}

/** The full-screen mobile menu (a modal <dialog>, opened by ui/header.js). @param {BuildContext} ctx */
function mobileMenu(ctx) {
  const { site } = ctx;
  return html`<dialog class="mobile-menu" id="mobile-menu" aria-label="Menu">
    <div class="mobile-menu__inner">
      <div class="mobile-menu__top">
        ${brand(ctx, { className: 'brand--on-dark' })}
        <button class="mobile-menu__close" type="button" data-menu-close autofocus>${icon('x')}<span class="sr-only">Close menu</span></button>
      </div>
      <nav class="mobile-menu__nav" aria-label="Main">
        <ul class="mm-list" role="list">
          ${site.nav.map((item) =>
            item.menu || item.children?.length
              ? html`<li><details class="mm-group">
                  <summary>${item.label}${icon('chevron-down', { className: 'mm-group__icon' })}</summary>
                  ${megaContent(ctx, item, { compact: true })}
                </details></li>`
              : html`<li><a class="mm-link" href="${url(item.href)}">${item.label}</a></li>`
          )}
          <li><a class="mm-link" href="${url(site.cta.give.href)}">${site.cta.give.label}</a></li>
        </ul>
      </nav>
      <div class="mobile-menu__cta">
        <p class="mobile-menu__new">${site.cta.newHere.text}</p>
        ${button({ label: site.cta.primary.label, href: site.cta.primary.href, variant: 'primary', className: 'btn--block' })}
      </div>
    </div>
  </dialog>`;
}
