// @ts-check
/**
 * Every internal link and asset goes through these helpers, so the site can
 * live at the domain root (Netlify, cPanel) or under a sub-path without edits.
 *
 *   url('/about/')            → '/about/'            (basePath "")
 *                             → '/imara/about/'      (basePath "/imara")
 *   asset('css/site.css')     → '/assets/css/site.css?v=1a2b3c4d'
 *   asset('icons/sprite.svg#i-menu') keeps the fragment after the version.
 *
 * The build calls configure() before rendering any page.
 */

/** @type {{ basePath: string, siteUrl: string, manifest: Map<string, string> }} */
const config = { basePath: '', siteUrl: '', manifest: new Map() };

/**
 * Normalise a base path to '' or '/segment[/segment]' (no trailing slash).
 * @param {string | null | undefined} value
 */
export function normaliseBasePath(value) {
  const trimmed = String(value ?? '').trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}

/**
 * @param {{ basePath?: string, siteUrl?: string, manifest?: Map<string, string> }} options
 */
export function configure(options) {
  if (options.basePath !== undefined) config.basePath = normaliseBasePath(options.basePath);
  if (options.siteUrl !== undefined) config.siteUrl = String(options.siteUrl).replace(/\/+$/, '');
  if (options.manifest) config.manifest = options.manifest;
}

export function basePath() {
  return config.basePath;
}

/** True for links that leave the site (or are not paths at all). */
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/**
 * A site-internal link, prefixed with basePath. External URLs, `mailto:`,
 * `tel:` and pure `#hash` links pass through unchanged.
 * @param {string} [path]
 */
export function url(path = '/') {
  if (EXTERNAL.test(path) || path.startsWith('#')) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${config.basePath}${clean}`;
}

/**
 * The absolute URL of an internal path (canonical links, sitemap, Open Graph).
 * @param {string} [path]
 */
export function absoluteUrl(path = '/') {
  return `${config.siteUrl}${url(path)}`;
}

/**
 * A file in `assets/`, with a content hash for cache busting.
 * Throws at build time if the file does not exist, so typos never ship.
 * @param {string} path e.g. 'css/site.css' or 'icons/sprite.svg#i-menu'
 */
export function asset(path) {
  const [file, fragment] = path.replace(/^\/+/, '').replace(/^assets\//, '').split('#');
  const version = config.manifest.get(file);
  if (!version) throw new Error(`asset(): unknown asset "${file}". Is it in src/assets/?`);
  return `${config.basePath}/assets/${file}?v=${version}${fragment ? `#${fragment}` : ''}`;
}

/**
 * An asset as an absolute URL (Open Graph and JSON-LD need absolute URLs).
 * @param {string} path
 */
export function absoluteAsset(path) {
  return `${config.siteUrl}${asset(path)}`;
}

/**
 * Whether an asset exists (for optional images).
 * @param {string} path
 */
export function hasAsset(path) {
  return config.manifest.has(path.replace(/^\/+/, '').replace(/^assets\//, '').split('#')[0]);
}
