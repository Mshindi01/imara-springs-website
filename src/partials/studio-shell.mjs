// @ts-check
/*
 * The Studio shell (Part C1 prototype): the prototype bar, the sidebar and the screen
 * header. The screen itself is drawn by assets/js/studio/app.js from the schema; without
 * JavaScript the page says so (the Studio is an editing tool, not public content).
 */
import { html, attrs } from '../lib/html.mjs';
import { url, asset } from '../lib/url.mjs';
import { icon } from './icon.mjs';
import { SCREENS, GROUPS } from '../assets/js/studio/schema.js';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').PageMeta} PageMeta */
/** @typedef {import('../lib/html.mjs').SafeHtml} SafeHtml */

/** @param {string} id */
export const studioHref = (id) => (id === 'signin' ? '/studio/' : `/studio/${id}/`);

/**
 * @param {BuildContext} ctx
 * @param {PageMeta} meta
 * @param {SafeHtml} body
 */
export function studioShell(ctx, meta, body) {
  const screen = SCREENS.find((s) => s.id === meta.screen);
  if (!screen) throw new Error(`studio: unknown screen "${meta.screen}"`);
  const signin = screen.id === 'signin';

  return html`<a class="skip-link" href="#main">Skip to content</a>
  <div class="studio-bar" role="note">
    <p class="studio-bar__text">${icon('info')}<span><strong>Prototype:</strong> your changes stay on this device and don’t change the website yet.</span></p>
    <div class="studio-bar__actions">
      <span class="studio-bar__user" data-studio-user hidden></span>
      <button class="studio-bar__btn" type="button" data-studio-reset hidden>${icon('rotate-ccw')}Reset</button>
    </div>
  </div>
  <div${attrs({ class: ['studio-app', signin && 'studio-app--signin'] })}
    data-seed="${url('/studio/seed.json')}"
    data-base="${ctx.site.basePath}"
    data-sprite="${asset('icons/sprite.svg')}"
    data-screen="${screen.id}">
    ${signin
      ? ''
      : html`<nav class="studio-nav" aria-label="Studio">
          <a class="studio-nav__brand" href="${url('/studio/dashboard/')}">
            <img src="${asset('images/favicon.svg')}" alt="" width="28" height="28">
            <span>Studio<small>${ctx.site.shortName}</small></span>
          </a>
          <button class="studio-nav__toggle" type="button" aria-expanded="false" aria-controls="studio-menu" data-studio-menu>${icon('menu')}<span>Menu</span></button>
          <div class="studio-nav__menu" id="studio-menu">
            ${GROUPS.map(
              (group) => html`<p class="studio-nav__group">${group}</p>
                <ul role="list">
                  ${SCREENS.filter((s) => s.group === group).map(
                    (s) => html`<li data-roles="${s.roles.join(' ')}">
                      <a${attrs({ href: url(studioHref(s.id)), 'aria-current': s.id === screen.id ? 'page' : null })}>${icon(s.icon)}<span>${s.title}</span></a>
                    </li>`
                  )}
                </ul>`
            )}
            <p class="studio-nav__foot"><a href="${url('/')}" target="_blank" rel="noopener">${icon('external-link')}Open the website<span class="sr-only"> (opens in a new tab)</span></a></p>
          </div>
        </nav>`}
    <main id="main" class="studio-main" tabindex="-1">
      <header class="studio-head">
        <div>
          <h1 class="studio-head__title">${screen.title}</h1>
          <p class="studio-head__intro">${screen.intro}</p>
        </div>
        <div class="studio-head__actions" data-studio-actions></div>
      </header>
      <p class="s-context" data-studio-context hidden></p>
      <div class="studio-status" data-studio-status role="status" aria-live="polite"></div>
      ${body}
      <div class="studio-screen" data-studio-screen>
        <noscript><p class="studio-empty">The Studio needs JavaScript switched on. The website itself works without it.</p></noscript>
        <p class="studio-loading js-only">Loading…</p>
      </div>
    </main>
  </div>`;
}
