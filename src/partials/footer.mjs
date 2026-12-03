// @ts-check
import { html } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { currentYear, isKnown } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';
import { brand } from './header.mjs';
import { tagline } from './tagline.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * Site footer. Its navigation (#footer-nav) is also the no-JS fallback for the
 * mobile menu button, so it lists every section.
 * @param {BuildContext} ctx
 */
export function footer(ctx) {
  const { site, data } = ctx;
  const social = site.social.filter((s) => isKnown(s.url));
  const columns = site.footer.columns.map((col) =>
    col.title === 'Our Locations'
      ? { ...col, links: [...col.links, ...data.locations.branches.map((b) => ({ label: b.name, href: `/locations/${b.slug}/` }))] }
      : col
  );

  return html`<footer class="site-footer">
  <div class="container">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        ${brand(ctx, { className: 'brand--colour-on-dark' })}
        ${tagline({ className: 'site-footer__tagline', animate: false })}
        ${button({ label: site.cta.primary.label, href: site.cta.primary.href, variant: 'primary' })}
        ${social.length
          ? html`<ul class="site-footer__social" role="list">
              ${social.map(
                (s) => html`<li><a href="${s.url}" target="_blank" rel="noopener">${icon(s.platform)}<span class="sr-only">${s.label} (opens in a new tab)</span></a></li>`
              )}
            </ul>`
          : ''}
      </div>
      <nav class="site-footer__nav" id="footer-nav" aria-label="Footer" tabindex="-1">
        ${columns.map(
          (col) => html`<div class="site-footer__col">
            <h2 class="site-footer__heading">${col.title}</h2>
            <ul role="list">${col.links.map((l) => html`<li><a href="${url(l.href)}">${l.label}</a></li>`)}</ul>
          </div>`
        )}
      </nav>
    </div>
    <div class="site-footer__bottom">
      <p>© ${currentYear()} ${site.name}</p>
      <ul class="site-footer__legal" role="list">
        <li><a href="${url(site.cta.newHere.href)}">I'm new</a></li>
        ${site.footer.legal.map((l) => html`<li><a href="${url(l.href)}">${l.label}</a></li>`)}
        <li><button type="button" class="site-footer__cookies" data-cookie-settings hidden>Cookie settings</button></li>
        ${site.footer.staff
          ? html`<li><a class="site-footer__staff" href="${url(site.footer.staff.href)}" rel="nofollow" data-staff-link>${site.footer.staff.label}</a></li>`
          : ''}
      </ul>
    </div>
  </div>
</footer>`;
}
