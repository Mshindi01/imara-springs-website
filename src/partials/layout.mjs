// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { currentYear } from '../lib/format.mjs';
import { head } from './head.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').PageMeta} PageMeta */
/** @typedef {import('../lib/html.mjs').SafeHtml} SafeHtml */

/**
 * The page shell. The header, mega-nav, "New here?" band and full footer
 * partials arrive in A2/A3; until then the shell is the skip link, <main>
 * and a minimal footer.
 * @param {{ ctx: BuildContext, meta: PageMeta, body: SafeHtml, is404?: boolean }} props
 */
export function layout({ ctx, meta, body, is404 = false }) {
  const modules = (meta.modules ?? []).join(' ');

  return html`<!doctype html>
<html lang="${ctx.site.lang}" class="no-js">
<head>${head({ ctx, meta, is404 })}</head>
<body${attrs({ class: meta.bodyClass, 'data-modules': modules || null })}>
  <a class="skip-link" href="#main">Skip to content</a>
  <main id="main" tabindex="-1">
    ${body}
  </main>
  <footer class="site-footer">
    <div class="container">
      <p>© ${currentYear()} ${ctx.site.name} · ${ctx.site.tagline}</p>
    </div>
  </footer>
</body>
</html>
`;
}
