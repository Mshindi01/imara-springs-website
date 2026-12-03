// @ts-check
/**
 * The zero-dependency static build: src/ → dist/
 *
 *   node tools/build.mjs           one build
 *   node tools/build.mjs --watch   rebuild on every change in src/ (each build runs in a
 *                                  fresh child process, so edited modules are always reloaded)
 *
 * Steps: clean dist → load src/data/*.json → copy assets → generate placeholders →
 * theme.css (theme of the year) + the site.css bundle → content-hash manifest →
 * render src/pages/**\/*.page.mjs and src/templates/*.mjs through the layout →
 * sitemap.xml, robots.txt, _headers + _redirects (Netlify), 404.html.
 * The Studio (Part C1 prototype, /studio/): its own stylesheet (css/studio/index.css →
 * assets/css/studio.css), its starting data (studio/seed.json) and the shared colour maths
 * (src/lib/color.mjs → assets/js/studio/color.js). Never linked from the public site.
 *
 * Environment overrides:
 *   BASE_PATH   serve under a sub-path (default: site.json basePath, "" on Netlify)
 *   URL         Netlify sets this to the site's main URL (canonical links, sitemap)
 *   SITE_URL    explicit override for the above
 */
import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { watch } from 'node:fs';
import { join, relative, dirname, posix } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { SRC, DIST, walk, toPosix, loadData, parseTokens, HEX } from './lib/shared.mjs';
import { placeholderSvg } from './lib/placeholders.mjs';
import { configure, normaliseBasePath, absoluteUrl } from '../src/lib/url.mjs';
import { layout } from '../src/partials/layout.mjs';

/** @typedef {import('../src/lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../src/lib/types.mjs').PageMeta} PageMeta */
/** @typedef {{ route: string, meta: any, render: (ctx: BuildContext) => any, source: string, is404?: boolean, files?: { name: string, content: string }[] }} PageEntry */

const ASSETS_SRC = join(SRC, 'assets');
const ASSETS_OUT = join(DIST, 'assets');

/** Source files that are inputs to generated assets, not shipped as-is. */
const SKIP_ASSET = [/^css\//, /^icons\/icons\.json$/, /^icons\/brand\//, /\.md$/];

if (process.argv.includes('--watch')) {
  watchMode();
} else {
  build().catch((error) => {
    console.error(`✗ build failed: ${error.stack ?? error.message}`);
    process.exit(1);
  });
}

async function build() {
  const started = performance.now();
  const data = await loadData();
  const { setSampleLabels } = await import('../src/lib/samples.mjs');
  setSampleLabels(data.site.showSampleLabels !== false);
  const { site, theme } = data;

  const basePath = normaliseBasePath(process.env.BASE_PATH ?? site.basePath);
  const siteUrl = (process.env.SITE_URL || process.env.URL || site.url || `http://localhost:${process.env.PORT || 4000}`).replace(/\/+$/, '');

  validateTheme(theme);
  const tokens = { ...parseTokens(await readFile(join(ASSETS_SRC, 'css/tokens.css'), 'utf8')) };
  for (const key of /** @type {const} */ (['accent', 'deep', 'sky'])) tokens[key] = theme[key];

  // 1. Clean
  await rm(DIST, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  await mkdir(ASSETS_OUT, { recursive: true });

  // 2. Copy assets
  for (const file of await walk(ASSETS_SRC)) {
    const rel = toPosix(relative(ASSETS_SRC, file));
    if (SKIP_ASSET.some((re) => re.test(rel))) continue;
    await mkdir(dirname(join(ASSETS_OUT, rel)), { recursive: true });
    await copyFile(file, join(ASSETS_OUT, rel));
  }

  // 2b. The Studio reuses the build's colour maths in the browser (one source of truth)
  await mkdir(join(ASSETS_OUT, 'js/studio'), { recursive: true });
  await copyFile(join(SRC, 'lib/color.mjs'), join(ASSETS_OUT, 'js/studio/color.js'));

  // 3. Branded placeholders
  await mkdir(join(ASSETS_OUT, 'images/placeholders'), { recursive: true });
  for (const p of data.photos?.placeholders ?? []) {
    await writeFile(join(ASSETS_OUT, `images/placeholders/${p.id}.svg`), placeholderSvg(p, tokens));
  }

  // 4. Content-hash manifest (non-CSS first: the CSS references fonts and images)
  /** @type {Map<string, string>} */
  const manifest = new Map();
  for (const file of await walk(ASSETS_OUT)) {
    manifest.set(toPosix(relative(ASSETS_OUT, file)), hash(await readFile(file)));
  }

  // 5. CSS: theme of the year + the bundle
  await mkdir(join(ASSETS_OUT, 'css'), { recursive: true });
  const themeCss =
    `/* Theme of the year ${theme.year}: ${theme.name}. Generated from src/data/theme.json; do not edit. */\n` +
    `:root{--accent:${theme.accent};--deep:${theme.deep};--sky:${theme.sky}}\n`;
  await emit(manifest, 'css/theme.css', themeCss);

  const bundle = await bundleCss(join(ASSETS_SRC, 'css/index.css'));
  await emit(manifest, 'css/site.css', versionCssUrls(minifyCss(bundle), manifest));
  const studioBundle = await bundleCss(join(ASSETS_SRC, 'css/studio/index.css'));
  await emit(manifest, 'css/studio.css', versionCssUrls(minifyCss(studioBundle), manifest));

  configure({ basePath, siteUrl, manifest });

  // 6. Pages + templates
  const entries = [...(await discoverPages()), ...(await discoverTemplates(data, tokens))];
  const seen = new Map();
  for (const entry of entries) {
    if (seen.has(entry.route)) throw new Error(`Route ${entry.route} is produced by both ${seen.get(entry.route)} and ${entry.source}`);
    seen.set(entry.route, entry.source);
  }

  // meta may be an object or a function of the context (copy from data, JSON-LD URLs).
  // Resolve them all first so every page knows the others' titles (breadcrumb data).
  const dev = process.env.IMARA_DEV === '1';
  for (const entry of entries) {
    if (typeof entry.meta === 'function') entry.meta = entry.meta({ site, theme, data, tokens, route: entry.route, dev });
    validateMeta(entry);
  }
  /** @type {Map<string, string>} */
  const titles = new Map(entries.filter((e) => !e.is404).map((e) => [e.route, e.meta.title]));

  for (const entry of entries) {
    /** @type {BuildContext} */
    const ctx = { site, theme, data, tokens, route: entry.route, dev, titles };
    const body = entry.render(ctx);
    const page = layout({ ctx, meta: entry.meta, body, is404: entry.is404 });
    const out = entry.is404 ? join(DIST, '404.html') : join(DIST, ...entry.route.split('/').filter(Boolean), 'index.html');
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, tidy(String(page)));
    // Extra files a generated page ships next to its index.html (e.g. an event's .ics)
    for (const file of entry.files ?? []) {
      if (!/^[a-z0-9-]+.[a-z0-9]+$/.test(file.name)) throw new Error(`${entry.source}: bad file name "${file.name}"`);
      await writeFile(join(dirname(out), file.name), file.content);
    }
  }

  // 6b. The Studio's starting data: every data file as built, the resolved colour tokens and
  // a hash, so a draft made against older data can say "the website changed since".
  const seedBody = JSON.stringify({ data, tokens });
  await mkdir(join(DIST, 'studio'), { recursive: true });
  await writeFile(join(DIST, 'studio', 'seed.json'), JSON.stringify({ hash: hash(seedBody), built: new Date().toISOString(), basePath, data, tokens }));

  // 7. sitemap.xml, robots.txt, _headers
  const indexable = entries.filter((e) => !e.is404 && !e.meta.noindex);
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    indexable.map((e) => `  <url><loc>${absoluteUrl(e.route)}</loc></url>`).join('\n') +
    `\n</urlset>\n`;
  await writeFile(join(DIST, 'sitemap.xml'), sitemap);

  const robots = site.allowIndexing
    ? `User-agent: *\nAllow: /\nDisallow: ${basePath}/studio/\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`
    : `# Draft preview: not for search engines yet. Set "allowIndexing": true in src/data/site.json at launch.\nUser-agent: *\nDisallow: /\nDisallow: ${basePath}/studio/\n`;
  await writeFile(join(DIST, 'robots.txt'), robots);
  await writeFile(join(DIST, '_headers'), netlifyHeaders(basePath, site.allowIndexing));
  // Old addresses that moved (site.json "redirects"): permanent 301s, with and without the slash.
  const redirects = (site.redirects ?? []).flatMap((/** @type {{ from: string, to: string }} */ r) => {
    const from = `${basePath}${r.from}`;
    const to = `${basePath}${r.to}`;
    return [`${from} ${to} 301`, ...(from.endsWith('/') ? [`${from.slice(0, -1)} ${to} 301`] : [])];
  });
  await writeFile(join(DIST, '_redirects'), `# Generated by tools/build.mjs from site.json "redirects". Do not edit.\n${redirects.join('\n')}\n`);

  const ms = Math.round(performance.now() - started);
  console.log(`✓ built ${entries.length} page${entries.length === 1 ? '' : 's'} in ${ms}ms → dist/ (basePath "${basePath}", ${siteUrl})`);
}

/* ───────────────────────── pages ───────────────────────── */

/** @returns {Promise<PageEntry[]>} */
async function discoverPages() {
  const dir = join(SRC, 'pages');
  /** @type {PageEntry[]} */
  const entries = [];
  for (const file of await walk(dir)) {
    if (!file.endsWith('.page.mjs')) continue;
    const rel = toPosix(relative(dir, file)).replace(/\.page\.mjs$/, '');
    const is404 = rel === '404';
    const route = is404 ? '/404.html' : `/${rel.replace(/(^|\/)index$/, '')}/`.replace(/\/+/g, '/');
    const mod = await import(pathToFileURL(file).href);
    if (typeof mod.render !== 'function') throw new Error(`${rel}.page.mjs must export render(ctx)`);
    entries.push({ route, meta: mod.meta, render: mod.render, source: `pages/${rel}.page.mjs`, is404 });
  }
  if (!entries.some((e) => e.is404)) throw new Error('src/pages/404.page.mjs is required');
  return entries;
}

/**
 * @param {any} data
 * @param {Record<string, string>} tokens
 * @returns {Promise<PageEntry[]>}
 */
async function discoverTemplates(data, tokens) {
  const dir = join(SRC, 'templates');
  /** @type {PageEntry[]} */
  const entries = [];
  for (const file of await walk(dir)) {
    if (!file.endsWith('.mjs')) continue;
    const name = toPosix(relative(dir, file));
    const mod = await import(pathToFileURL(file).href);
    if (typeof mod.routes !== 'function') throw new Error(`templates/${name} must export routes(ctx)`);
    const ctx = { site: data.site, theme: data.theme, data, tokens, route: '', dev: false };
    for (const page of mod.routes(ctx)) {
      if (!/^\/(?:[a-z0-9-]+\/)+$/.test(page.route)) {
        throw new Error(`templates/${name}: route "${page.route}" must look like /a/b/ (lowercase, slashes at both ends)`);
      }
      entries.push({ ...page, source: `templates/${name}` });
    }
  }
  return entries;
}

/** @param {PageEntry} entry */
function validateMeta(entry) {
  const meta = entry.meta;
  if (!meta || typeof meta.title !== 'string' || !meta.title.trim()) throw new Error(`${entry.source}: meta.title is required`);
  if (typeof meta.description !== 'string' || !meta.description.trim()) throw new Error(`${entry.source}: meta.description is required`);
}

/** @param {any} theme */
function validateTheme(theme) {
  for (const key of ['accent', 'deep', 'sky']) {
    if (!HEX.test(theme[key] ?? '')) throw new Error(`theme.json: "${key}" must be a hex colour like #7AC943`);
  }
  if (!Number.isInteger(theme.year)) throw new Error('theme.json: "year" must be a number');
}

/* ───────────────────────── CSS ───────────────────────── */

/**
 * Inline `@import "x.css";` recursively, rebasing relative url()s to the css/ root.
 * @param {string} file
 * @param {Set<string>} [stack]
 * @returns {Promise<string>}
 */
async function bundleCss(file, stack = new Set()) {
  if (stack.has(file)) throw new Error(`Circular @import: ${file}`);
  stack.add(file);
  const cssRoot = join(ASSETS_SRC, 'css');
  const fromRoot = toPosix(relative(cssRoot, dirname(file))) || '.';
  let css = await readFile(file, 'utf8');

  // Rebase url()s of files in sub-folders so they still resolve from css/site.css.
  if (fromRoot !== '.') {
    css = css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (match, quote, ref) => {
      if (/^(?:[a-z]+:|\/|#)/i.test(ref)) return match;
      return `url(${quote}${posix.normalize(posix.join(fromRoot, ref))}${quote})`;
    });
  }

  const imports = [...css.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+)["']\s*\)?\s*;/g)];
  for (const match of imports) {
    const target = join(dirname(file), match[1]);
    css = css.replace(match[0], `/* ${match[1]} */\n${await bundleCss(target, new Set(stack))}`);
  }
  return css;
}

/** Light minification: drop comments and blank lines, trim indentation. @param {string} css */
function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

/**
 * Add ?v=<hash> to every local url() in the bundle (it lives in css/).
 * @param {string} css
 * @param {Map<string, string>} manifest
 */
function versionCssUrls(css, manifest) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (match, quote, ref) => {
    if (/^(?:[a-z]+:|#)/i.test(ref)) return match;
    if (ref.startsWith('/')) throw new Error(`CSS url(${ref}): use a relative path, never a root path (basePath)`);
    const [path] = ref.split(/[?#]/);
    const target = posix.normalize(posix.join('css', path));
    const version = manifest.get(target);
    if (!version) throw new Error(`CSS url(${ref}) points to a missing asset (${target})`);
    return `url(${quote}${path}?v=${version}${quote})`;
  });
}

/* ───────────────────────── output ───────────────────────── */

/** @param {string | Buffer} content */
function hash(content) {
  return createHash('sha256').update(content).digest('hex').slice(0, 10);
}

/**
 * Write a generated asset and add it to the manifest.
 * @param {Map<string, string>} manifest
 * @param {string} rel
 * @param {string} content
 */
async function emit(manifest, rel, content) {
  await writeFile(join(ASSETS_OUT, rel), content);
  manifest.set(rel, hash(content));
}

/** Collapse the blank lines template literals leave behind. @param {string} markup */
function tidy(markup) {
  return markup
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line, i, lines) => line !== '' || (lines[i - 1] ?? '') !== '')
    .join('\n');
}

/**
 * Netlify response headers. Security basics everywhere; long caching only for
 * assets that are always referenced with a ?v=<hash> (CSS, fonts, images, icons).
 * JS stays revalidated because modules import each other without versions.
 * @param {string} basePath
 * @param {boolean} allowIndexing
 */
function netlifyHeaders(basePath, allowIndexing) {
  const immutable = ['css', 'fonts', 'images', 'icons']
    .map((dir) => `${basePath}/assets/${dir}/*\n  Cache-Control: public, max-age=31536000, immutable`)
    .join('\n\n');
  return `# Generated by tools/build.mjs (Netlify _headers). Do not edit.
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()${allowIndexing ? '' : '\n  X-Robots-Tag: noindex, nofollow'}

${immutable}
`;
}

/* ───────────────────────── watch ───────────────────────── */

function watchMode() {
  const self = fileURLToPath(import.meta.url);
  let running = false;
  let queued = false;
  /** @type {NodeJS.Timeout | undefined} */
  let timer;

  const run = () => {
    if (running) {
      queued = true;
      return;
    }
    running = true;
    const child = spawn(process.execPath, [self], { stdio: 'inherit', env: process.env });
    child.on('exit', (code) => {
      running = false;
      console.log(code === 0 ? '[watch] build ok' : '[watch] build failed (fix the error above; still watching)');
      if (queued) {
        queued = false;
        run();
      }
    });
  };

  run();
  watch(SRC, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(run, 150);
  });
  console.log('[watch] watching src/ for changes…');
}
