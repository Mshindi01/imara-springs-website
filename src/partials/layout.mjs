// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { currentYear } from '../lib/format.mjs';
import { head } from './head.mjs';
import { header } from './header.mjs';
import { footer } from './footer.mjs';
import { newHereBand } from './new-here-band.mjs';
import { consent } from './consent.mjs';
import { studioShell } from './studio-shell.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').PageMeta} PageMeta */
/** @typedef {import('../lib/html.mjs').SafeHtml} SafeHtml */

/**
 * The page shell: skip link, header (mega-menus + mobile menu), <main>, the
 * "New here?" band (every page except /im-new/), footer.
 * meta.chrome === false → a minimal shell (the A1 coming-soon page).
 * Pages with chrome always load the "header", "reveal" and "consent" modules (the cookie
 * prompt + settings render on every page with chrome).
 * @param {{ ctx: BuildContext, meta: PageMeta, body: SafeHtml, is404?: boolean }} props
 */
export function layout({ ctx, meta, body, is404 = false }) {
  // The Studio (Part C1 prototype) has its own shell: no site header, footer or cookie prompt.
  if (meta.studio) {
    return html`<!doctype html>
<html lang="${ctx.site.lang}" class="no-js">
<head>${head({ ctx, meta, is404 })}</head>
<body class="studio" data-modules="studio">
  ${studioShell(ctx, meta, body)}
</body>
</html>
`;
  }
  const chrome = meta.chrome !== false;
  const modules = new Set([...(chrome ? ['header', 'reveal', 'consent', 'bg-video'] : []), ...(meta.modules ?? [])]);
  const showNewHere = chrome && meta.newHere !== false && ctx.route !== '/im-new/';

  return html`<!doctype html>
<html lang="${ctx.site.lang}" class="no-js">
<head>${head({ ctx, meta, is404 })}</head>
<body${attrs({ class: meta.bodyClass, 'data-modules': [...modules].join(' ') || null })}>
  <a class="skip-link" href="#main">Skip to content</a>
  ${chrome && ctx.site.reviewBanner?.enabled ? reviewBanner(ctx.site.reviewBanner) : ''}
  ${chrome ? header(ctx) : ''}
  <main id="main" tabindex="-1">
    ${body}
  </main>
  ${showNewHere ? newHereBand(ctx) : ''}
  ${chrome
    ? footer(ctx)
    : html`<footer class="site-footer site-footer--minimal">
        <div class="container"><p>© ${currentYear()} ${ctx.site.name} · ${ctx.site.tagline}</p></div>
      </footer>`}
  ${chrome ? consent(ctx) : ''}
</body>
</html>
`;
}

/**
 * The optional "Draft preview: share your feedback" bar (site.reviewBanner.enabled).
 * @param {{ text: string, linkLabel: string, href: string }} b
 */
function reviewBanner(b) {
  const external = /^https?:/i.test(b.href);
  return html`<div class="review-banner" role="note">
    <p class="container review-banner__inner"><span>${b.text}</span>${
      b.href
        ? html` <a${attrs({ href: b.href, target: external ? '_blank' : null, rel: external ? 'noopener' : null })}>${b.linkLabel}${external ? html`<span class="sr-only"> (opens in a new tab)</span>` : ''}</a>`
        : ''
    }</p>
  </div>`;
}
