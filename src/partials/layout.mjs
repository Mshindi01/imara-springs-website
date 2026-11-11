// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { currentYear } from '../lib/format.mjs';
import { head } from './head.mjs';
import { header } from './header.mjs';
import { footer } from './footer.mjs';
import { newHereBand } from './new-here-band.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').PageMeta} PageMeta */
/** @typedef {import('../lib/html.mjs').SafeHtml} SafeHtml */

/**
 * The page shell: skip link, header (mega-menus + mobile menu), <main>, the
 * "New here?" band (every page except /im-new/), footer.
 * meta.chrome === false → a minimal shell (the A1 coming-soon page).
 * Pages with chrome always load the "header" and "reveal" modules.
 * @param {{ ctx: BuildContext, meta: PageMeta, body: SafeHtml, is404?: boolean }} props
 */
export function layout({ ctx, meta, body, is404 = false }) {
  const chrome = meta.chrome !== false;
  const modules = new Set([...(chrome ? ['header', 'reveal'] : []), ...(meta.modules ?? [])]);
  const showNewHere = chrome && meta.newHere !== false && ctx.route !== '/im-new/';

  return html`<!doctype html>
<html lang="${ctx.site.lang}" class="no-js">
<head>${head({ ctx, meta, is404 })}</head>
<body${attrs({ class: meta.bodyClass, 'data-modules': [...modules].join(' ') || null })}>
  <a class="skip-link" href="#main">Skip to content</a>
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
</body>
</html>
`;
}
