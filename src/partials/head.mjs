// @ts-check
import { html, raw } from '../lib/html.mjs';
import { asset, absoluteUrl, absoluteAsset, hasAsset } from '../lib/url.mjs';
import { isKnown } from '../lib/format.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').PageMeta} PageMeta */

/** The font preloaded on every page (DESIGN_SYSTEM §2): Montserrat sets headlines and text. */
const PRELOAD_FONTS = ['fonts/montserrat.woff2'];

/** The branded share image (1200×630 PNG, `npm run og`). */
const DEFAULT_OG = 'images/og-default.png';

/**
 * JSON-LD is data, not script: serialise safely (no "</script>" break-out).
 * @param {unknown} data
 */
function jsonLd(data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return html`<script type="application/ld+json">${raw(json)}</script>`;
}

/**
 * Structured data for every page (one @graph): the church itself (site-wide, @id
 * <site>/#church), a BreadcrumbList built from the route (Home › parent pages › this
 * page, using each page's title), and the page's own nodes (meta.jsonLd: Place per
 * branch, Event per real event).
 * @param {BuildContext} ctx @param {PageMeta} meta @param {boolean} is404
 */
function structuredData(ctx, meta, is404) {
  const { site } = ctx;
  const sameAs = site.social.filter((s) => isKnown(s.url)).map((s) => s.url);
  /** @type {Record<string, unknown>[]} */
  const graph = [
    {
      '@type': 'Church',
      '@id': `${absoluteUrl('/')}#church`,
      name: site.name,
      alternateName: site.shortName,
      url: absoluteUrl('/'),
      description: site.description,
      slogan: site.tagline,
      ...(hasAsset(DEFAULT_OG) ? { image: absoluteAsset(DEFAULT_OG) } : {}),
      ...(sameAs.length ? { sameAs } : {}),
      logo: absoluteAsset('images/logo/imara-springs-logo-stacked.svg'),
    },
  ];
  if (!is404 && ctx.route !== '/' && ctx.titles) {
    const parts = ctx.route.split('/').filter(Boolean);
    const trail = parts.map((_, i) => `/${parts.slice(0, i + 1).join('/')}/`).filter((r) => ctx.titles?.has(r));
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [{ route: '/', name: 'Home' }, ...trail.map((r) => ({ route: r, name: ctx.titles?.get(r) ?? r }))].map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: absoluteUrl(item.route),
      })),
    });
  }
  if (meta.jsonLd) {
    const own = /** @type {any} */ (meta.jsonLd);
    for (const node of own['@graph'] ?? [own]) {
      const { '@context': _ignored, ...rest } = node;
      graph.push(rest);
    }
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/**
 * Everything inside <head>.
 * @param {{ ctx: BuildContext, meta: PageMeta, is404?: boolean }} props
 */
export function head({ ctx, meta, is404 = false }) {
  const { site, theme } = ctx;
  const title = meta.fullTitle ? meta.title : `${meta.title} · ${site.name}`;
  const noindex = !site.allowIndexing || meta.noindex || is404;
  const canonical = is404 ? null : absoluteUrl(ctx.route);
  const ogPath = meta.ogImage ?? (hasAsset(DEFAULT_OG) ? DEFAULT_OG : null);
  const ogImage = ogPath ? absoluteAsset(ogPath) : null;

  return html`
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <meta name="description" content="${meta.description}">
    ${noindex ? html`<meta name="robots" content="noindex, nofollow">` : ''}
    ${canonical ? html`<link rel="canonical" href="${canonical}">` : ''}
    <meta name="theme-color" content="${theme.deep}">
    <meta name="color-scheme" content="light">
    <meta property="og:site_name" content="${site.name}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${meta.description}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="en_KE">
    ${canonical ? html`<meta property="og:url" content="${canonical}">` : ''}
    ${ogImage
      ? html`<meta property="og:image" content="${ogImage}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${site.name}: ${site.tagline}">
    <meta name="twitter:card" content="summary_large_image">`
      : ''}
    <link rel="icon" href="${asset('images/favicon.svg')}" type="image/svg+xml">
    ${PRELOAD_FONTS.map(
      (file) => html`<link rel="preload" href="${asset(file)}" as="font" type="font/woff2" crossorigin>`
    )}
    <link rel="stylesheet" href="${asset('css/site.css')}">
    <link rel="stylesheet" href="${asset('css/theme.css')}">
    ${meta.studio ? html`<link rel="stylesheet" href="${asset('css/studio.css')}">` : ''}
    <script src="${asset('js/boot.js')}"></script>
    <script type="module" src="${asset('js/main.js')}"></script>
    ${jsonLd(structuredData(ctx, meta, is404))}
  `;
}
