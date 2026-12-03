// @ts-check
/**
 * Quality gate for dist/ (run after the build; Netlify runs it on every deploy).
 *
 *   node tools/check.mjs
 *
 * Errors fail the run (exit 1); warnings are printed only.
 *  - Pages: lang, <title>, meta description, exactly one <h1>, duplicate ids, img alt,
 *    target=_blank without rel=noopener, javascript: links
 *  - Links: broken internal links and #anchors (incl. sprite symbols), paths outside
 *    basePath (hand-written URLs), assets without ?v= (not built with asset())
 *  - Weight: images over 300 KB
 *  - Colour: raw hex outside tokens.css / theme.json; contrast of every text pair
 *    with the theme of the year applied (≥ 4.5:1)
 *  - Privacy: WhatsApp links, third-party iframes/scripts/stylesheets (embeds must be
 *    click-to-load), photos of children without consent, unapproved people's photos,
 *    GPS data in image EXIF (warning)
 *  - Studio (Part C1 prototype, /studio/): every Studio page is noindex, none is in the
 *    sitemap, robots.txt disallows /studio/, and no public page links to it except the
 *    footer "Staff" link (site.json footer.staff, rel=nofollow, data-staff-link)
 */
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { ROOT, SRC, DIST, walk, toPosix, loadData, resolvedTokens, contrast, HEX, CONTRAST_PAIRS, plannedRoutes } from './lib/shared.mjs';
import { normaliseBasePath } from '../src/lib/url.mjs';

/** @type {string[]} */
const errors = [];
/** @type {string[]} */
const warnings = [];
/** @type {string[]} */
const notes = [];
const MAX_IMAGE_BYTES = 300 * 1024;
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg']);
const WHATSAPP = /(?:whatsapp\.com|wa\.me\/|whatsapp:\/\/)/i;
const CHURCHTRAC_OK = /^(?:im-new\/index\.html|pillars\/index\.html|locations\/[a-z0-9-]+\/index\.html|studio\/)/;
/** @type {Set<string>} routes planned for later phases (see shared.mjs) */
let PLANNED = new Set();
/** @type {Set<string>} planned routes that pages already link to */
const plannedLinks = new Set();

/** @typedef {{ name: string, attrs: Map<string, string> }} Tag */
/** @typedef {{ file: string, rel: string, urlPath: string, tags: Tag[], ids: Set<string>, text: string }} Page */

async function main() {
  if (!existsSync(DIST)) {
    console.error('✗ check: dist/ not found. Run `npm run build` first.');
    process.exit(1);
  }
  const data = await loadData();
  const basePath = normaliseBasePath(process.env.BASE_PATH ?? data.site.basePath);
  PLANNED = plannedRoutes(data);
  const distFiles = await walk(DIST);

  /** @type {Map<string, Page>} keyed by dist-relative posix path */
  const pages = new Map();
  for (const file of distFiles.filter((f) => f.endsWith('.html'))) {
    const rel = toPosix(relative(DIST, file));
    const text = await readFile(file, 'utf8');
    const tags = parseTags(text);
    const urlPath = `${basePath}/${rel === 'index.html' ? '' : rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel}`;
    pages.set(rel, { file, rel, urlPath, tags, ids: collectIds(tags), text });
  }

  /** ids inside SVG files (sprite symbols), keyed by dist-relative path */
  /** @type {Map<string, Set<string>>} */
  const svgIds = new Map();
  for (const file of distFiles.filter((f) => f.endsWith('.svg'))) {
    svgIds.set(toPosix(relative(DIST, file)), new Set([...(await readFile(file, 'utf8')).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])));
  }

  for (const page of pages.values()) checkPage(page, pages, svgIds, basePath);
  for (const required of ['robots.txt', 'sitemap.xml', '_headers', '404.html']) {
    if (!existsSync(join(DIST, required))) errors.push(`dist/${required} is missing`);
  }

  await checkStudio(basePath);
  await checkImageWeight(distFiles);
  await checkRawHex();
  await checkContrast();
  await checkPrivacy(data, [...pages.values()]);
  if (plannedLinks.size) notes.push(`${plannedLinks.size} linked pages are planned for later phases: ${[...plannedLinks].sort().join(' ')}`);

  report(pages.size);
}

/* ───────────────────────── HTML parsing ───────────────────────── */

/** @param {string} value */
function decode(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/** @param {string} html @returns {Tag[]} */
function parseTags(html) {
  const clean = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2');
  /** @type {Tag[]} */
  const tags = [];
  const tagRe = /<([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*\/?>/g;
  const attrRe = /([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of clean.matchAll(tagRe)) {
    const attrs = new Map();
    for (const a of (match[2] ?? '').matchAll(attrRe)) {
      attrs.set(a[1].toLowerCase(), decode(a[2] ?? a[3] ?? a[4] ?? ''));
    }
    tags.push({ name: match[1].toLowerCase(), attrs });
  }
  return tags;
}

/** @param {Tag[]} tags */
function collectIds(tags) {
  const ids = new Set();
  for (const tag of tags) {
    if (tag.attrs.has('id')) ids.add(tag.attrs.get('id'));
    if (tag.name === 'a' && tag.attrs.has('name')) ids.add(tag.attrs.get('name'));
  }
  return ids;
}

/* ───────────────────────── page checks ───────────────────────── */

/**
 * @param {Page} page
 * @param {Map<string, Page>} pages
 * @param {Map<string, Set<string>>} svgIds
 * @param {string} basePath
 */
function checkPage(page, pages, svgIds, basePath) {
  const where = page.rel;
  const html = page.tags.find((t) => t.name === 'html');
  if (!html?.attrs.get('lang')) errors.push(`${where}: <html> has no lang`);

  const title = page.text.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  if (!title) errors.push(`${where}: missing <title>`);

  const description = page.tags.find((t) => t.name === 'meta' && t.attrs.get('name') === 'description');
  const desc = description?.attrs.get('content')?.trim() ?? '';
  if (!desc) errors.push(`${where}: missing meta description`);
  else if (desc.length > 170) warnings.push(`${where}: meta description is ${desc.length} characters (aim for ≤ 160)`);

  const h1s = page.tags.filter((t) => t.name === 'h1').length;
  if (h1s !== 1) errors.push(`${where}: has ${h1s} <h1> elements (expected exactly 1)`);

  /** @type {Map<string, number>} */
  const idCount = new Map();
  for (const tag of page.tags) {
    const id = tag.attrs.get('id');
    if (id) idCount.set(id, (idCount.get(id) ?? 0) + 1);
  }
  for (const [id, count] of idCount) if (count > 1) errors.push(`${where}: duplicate id="${id}" (${count}×)`);

  for (const tag of page.tags) {
    const a = tag.attrs;
    if (tag.name === 'img' && !a.has('alt')) errors.push(`${where}: <img src="${a.get('src')}"> has no alt attribute`);
    if (tag.name === 'a' && a.get('target') === '_blank' && !/\bnoopener\b/.test(a.get('rel') ?? '')) {
      errors.push(`${where}: target="_blank" link to ${a.get('href')} needs rel="noopener"`);
    }
    if (tag.name === 'iframe' && /^(?:https?:)?\/\//i.test(a.get('src') ?? '')) {
      errors.push(`${where}: third-party <iframe src="${a.get('src')}"> in the HTML. Embeds must be click-to-load facades (PRIVACY.md)`);
    }
    if (tag.name === 'script' && /^(?:https?:)?\/\//i.test(a.get('src') ?? '')) {
      errors.push(`${where}: third-party <script src="${a.get('src')}">. No external scripts or trackers in Part A`);
    }
    if (tag.name === 'link' && a.get('rel') === 'stylesheet' && /^(?:https?:)?\/\//i.test(a.get('href') ?? '')) {
      errors.push(`${where}: external stylesheet ${a.get('href')}. Fonts and CSS are self-hosted`);
    }

    for (const [name, value] of a) {
      if (WHATSAPP.test(value)) errors.push(`${where}: WhatsApp link (${value}). Never link WhatsApp groups (PRIVACY.md)`);
      // ChurchTrac: the connect card (I'm New), the pillar action buttons (Pillars, and the
      // branch pages that show them) and the Studio, which edits these links.
      if (/churchtrac\.com/i.test(value) && !CHURCHTRAC_OK.test(where)) {
        errors.push(`${where}: ChurchTrac link (${value}). The connect card lives only on /im-new/; link Get Connected there instead`);
      }
      if (/^\s*javascript:/i.test(value)) errors.push(`${where}: javascript: URL in ${name}`);
    }

    for (const ref of linkRefs(tag)) checkLink(where, page, ref, pages, svgIds, basePath);
  }

  // The Studio stays private: noindex on its pages, and never linked from the public site.
  const studio = where.startsWith('studio/');
  if (studio) {
    const robots = page.tags.find((t) => t.name === 'meta' && t.attrs.get('name') === 'robots')?.attrs.get('content') ?? '';
    if (!/noindex/.test(robots)) errors.push(`${where}: Studio pages must be noindex`);
  } else {
    for (const tag of page.tags) {
      // the one exception: the small footer "Staff" link (site.json footer.staff, rel=nofollow)
      if (tag.attrs.has('data-staff-link') && /\bnofollow\b/.test(tag.attrs.get('rel') ?? '')) continue;
      for (const ref of linkRefs(tag)) {
        if (new RegExp(`^(?:https?://[^/]+)?${basePath}/studio(?:/|$)`).test(ref)) errors.push(`${where}: links to the Studio (${ref}). The Studio is never linked from the public site`);
      }
    }
  }
}

/** robots.txt disallows /studio/ and the sitemap leaves it out. @param {string} basePath */
async function checkStudio(basePath) {
  const robots = existsSync(join(DIST, 'robots.txt')) ? await readFile(join(DIST, 'robots.txt'), 'utf8') : '';
  if (!robots.includes(`Disallow: ${basePath}/studio/`)) errors.push(`robots.txt must disallow ${basePath}/studio/`);
  const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? await readFile(join(DIST, 'sitemap.xml'), 'utf8') : '';
  if (/\/studio\//.test(sitemap)) errors.push('sitemap.xml lists Studio pages');
  if (!existsSync(join(DIST, 'studio', 'seed.json'))) errors.push('dist/studio/seed.json is missing (the Studio has no data)');
}

/** @param {Tag} tag @returns {string[]} */
function linkRefs(tag) {
  const a = tag.attrs;
  /** @type {string[]} */
  const refs = [];
  const rel = a.get('rel') ?? '';
  if (['a', 'area'].includes(tag.name) && a.has('href')) refs.push(a.get('href') ?? '');
  if (tag.name === 'link' && a.has('href') && !/\b(?:canonical|alternate)\b/.test(rel)) refs.push(a.get('href') ?? '');
  if (['script', 'img', 'source', 'video', 'audio', 'track', 'iframe'].includes(tag.name) && a.has('src')) refs.push(a.get('src') ?? '');
  if (tag.name === 'video' && a.has('poster')) refs.push(a.get('poster') ?? '');
  if (tag.name === 'use') refs.push(a.get('href') ?? a.get('xlink:href') ?? '');
  for (const attr of ['srcset', 'imagesrcset']) {
    if (a.has(attr)) refs.push(...(a.get(attr) ?? '').split(',').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean));
  }
  return refs;
}

/**
 * @param {string} where
 * @param {Page} page
 * @param {string} ref
 * @param {Map<string, Page>} pages
 * @param {Map<string, Set<string>>} svgIds
 * @param {string} basePath
 */
function checkLink(where, page, ref, pages, svgIds, basePath) {
  if (!ref || /^(?:https?:|mailto:|tel:|data:|blob:)/i.test(ref) || ref.startsWith('//')) return;

  const resolved = new URL(ref, `http://site.invalid${page.urlPath}`);
  let path = decodeURIComponent(resolved.pathname);
  const fragment = decodeURIComponent(resolved.hash.slice(1));

  if (basePath && !(path === basePath || path.startsWith(`${basePath}/`))) {
    errors.push(`${where}: ${ref} is outside basePath "${basePath}". Use url() / asset()`);
    return;
  }
  path = path.slice(basePath.length) || '/';

  if (path.startsWith('/assets/') && !resolved.searchParams.has('v') && !/\.js$/.test(path)) {
    errors.push(`${where}: ${ref} has no ?v= hash. Use asset()`);
  }

  let target = path.endsWith('/') ? `${path}index.html` : path;
  target = target.replace(/^\//, '');
  if (!existsSync(join(DIST, target))) {
    if (existsSync(join(DIST, target, 'index.html'))) {
      warnings.push(`${where}: ${ref} is missing its trailing slash (causes a redirect)`);
      target = `${target}/index.html`;
    } else if (PLANNED.has(path)) {
      plannedLinks.add(path);
      return;
    } else {
      errors.push(`${where}: broken link ${ref} (no dist/${target})`);
      return;
    }
  }

  if (!fragment) return;
  if (target.endsWith('.html')) {
    const ids = pages.get(target)?.ids;
    if (ids && !ids.has(fragment)) errors.push(`${where}: ${ref}: no element with id="${fragment}" on ${target}`);
  } else if (target.endsWith('.svg')) {
    if (!svgIds.get(target)?.has(fragment)) errors.push(`${where}: ${ref}: no symbol "${fragment}" in ${target}`);
  }
}

/* ───────────────────────── assets & colour ───────────────────────── */

/** @param {string[]} distFiles */
async function checkImageWeight(distFiles) {
  for (const file of distFiles) {
    if (!IMAGE_EXT.has(extname(file).toLowerCase())) continue;
    const { size } = await stat(file);
    if (size > MAX_IMAGE_BYTES) {
      errors.push(`${toPosix(relative(ROOT, file))}: ${Math.round(size / 1024)} KB (max 300 KB). Resize / re-export as WebP`);
    }
  }
}

/** Raw hex colours are allowed only in tokens.css and theme.json (and in image/icon files). */
async function checkRawHex() {
  const allowed = new Set(['src/assets/css/tokens.css', 'src/data/theme.json']); // (docs/theme-examples/ is not scanned)
  const skipDirs = ['src/assets/icons/', 'src/assets/images/', 'src/assets/fonts/'];
  const hexRe = /(^|[\s:(,"'=])#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\w-])/gi;
  for (const file of await walk(SRC)) {
    const rel = toPosix(relative(ROOT, file));
    if (allowed.has(rel) || skipDirs.some((d) => rel.startsWith(d))) continue;
    if (!/\.(?:css|mjs|js|json|html)$/.test(rel)) continue;
    const lines = (await readFile(file, 'utf8')).split('\n');
    lines.forEach((line, i) => {
      if (line.includes('allow-hex')) return;
      for (const m of line.matchAll(hexRe)) {
        errors.push(`${rel}:${i + 1}: raw colour #${m[2]}. Use a token (var(--…)) from tokens.css`);
      }
    });
  }
}

async function checkContrast() {
  const tokens = await resolvedTokens();
  const before = errors.length;
  for (const [fg, bg, label] of CONTRAST_PAIRS) {
    const a = tokens[fg];
    const b = tokens[bg];
    if (!a || !b || !HEX.test(a) || !HEX.test(b)) {
      errors.push(`contrast: --${fg} / --${bg} must both be hex colours in tokens.css or theme.json`);
      continue;
    }
    const ratio = contrast(a, b);
    if (ratio < 4.5) errors.push(`contrast: ${label}: --${fg} ${a} on --${bg} ${b} is ${ratio.toFixed(2)}:1 (needs ≥ 4.5:1). Adjust theme.json`);
  }
  if (errors.length === before) notes.push(`contrast: all ${CONTRAST_PAIRS.length} text pairs pass with the theme of the year`);
}

/* ───────────────────────── privacy ───────────────────────── */

/**
 * @param {any} data
 * @param {Page[]} pages
 */
async function checkPrivacy(data, pages) {
  // Nothing third-party may load before consent or a click: no YouTube/Google iframes
  // and no YouTube-hosted images in the built HTML (JS adds them after consent or play).
  for (const page of pages) {
    for (const tag of page.tags) {
      const src = tag.attrs.get('src') ?? '';
      const srcset = tag.attrs.get('srcset') ?? '';
      if (tag.name === 'iframe' && /youtube|google\./i.test(src)) {
        errors.push(`${page.rel}: an <iframe> to ${src} loads before consent. Use a facade (video-facade, map-facade, background video)`);
      }
      if (/ytimg\.com|img\.youtube\.com/i.test(`${src} ${srcset}`)) {
        errors.push(`${page.rel}: ${src} loads from YouTube before consent. Run "npm run thumbs" and use our own copy`);
      }
    }
  }

  // WhatsApp links anywhere in the data or templates.
  for (const file of await walk(SRC)) {
    const rel = toPosix(relative(ROOT, file));
    if (!/\.(?:json|mjs|js|html)$/.test(rel)) continue;
    if (WHATSAPP.test(await readFile(file, 'utf8'))) errors.push(`${rel}: contains a WhatsApp link. Never link WhatsApp groups (PRIVACY.md)`);
  }

  // Photos: children only with consent; every photo needs alt text and a file.
  for (const photo of data.photos?.photos ?? []) {
    const id = `photos.json "${photo.id ?? photo.file}"`;
    if (photo.children === true && photo.consent !== true) errors.push(`${id}: shows children but has no "consent": true`);
    if (typeof photo.children !== 'boolean') errors.push(`${id}: set "children": true/false`);
    if (!photo.alt?.trim()) errors.push(`${id}: missing alt text`);
    if (photo.file && !existsSync(join(SRC, 'assets', photo.file))) errors.push(`${id}: file src/assets/${photo.file} not found`);
  }
  const blocked = (data.photos?.photos ?? []).filter((p) => p.children === true && p.consent !== true).map((p) => p.file);

  // People: only approved people's photos may be published; sample cards never carry one.
  const people = [
    ...(data.people?.leadPastors ?? []),
    ...(data.people?.elders ?? []),
    ...(data.people?.executivePastors ?? []),
    ...(data.locations?.branches ?? []).flatMap((b) => b.dreamTeam ?? []),
  ];
  for (const person of people) {
    if ((person.approved !== true || person.sample) && person.photo) blocked.push(person.photo);
    if (person.sample && person.photo) errors.push(`people: sample "${person.id}" has a photo. Samples use the placeholder only`);
  }
  for (const b of data.locations?.branches ?? []) {
    if (b.pastors) errors.push(`locations.json "${b.slug}": "pastors" moved to people.json (executivePastors with "branch": "${b.slug}")`);
  }

  for (const file of blocked.filter(Boolean)) {
    const name = String(file).split('/').pop() ?? '';
    for (const page of pages) {
      if (page.text.includes(name)) errors.push(`${page.rel}: uses ${file}, which is not cleared for publishing (consent / approval)`);
    }
  }

  // EXIF GPS in source photos.
  for (const file of await walk(join(SRC, 'assets/images'))) {
    if (!/\.(?:jpe?g|png|webp)$/i.test(file)) continue;
    try {
      if (hasGps(await readFile(file))) {
        warnings.push(`${toPosix(relative(ROOT, file))}: contains GPS location data. Re-export without EXIF (PRIVACY.md §6)`);
      }
    } catch {
      warnings.push(`${toPosix(relative(ROOT, file))}: could not read EXIF data`);
    }
  }

  // Visible placeholders (information for the [CONFIRM] register).
  let confirm = 0;
  for (const page of pages) {
    const visible = page.text.replace(/<[^>]+>/g, ' ');
    confirm += (visible.match(/\[CONFIRM/g) ?? []).length;
    if (/\[Draft\]/.test(visible)) warnings.push(`${page.rel}: shows a raw "[Draft]" marker. Use stripDraft()`);
  }
  notes.push(`${confirm} visible [CONFIRM] placeholder${confirm === 1 ? '' : 's'} on built pages`);

  // Sample entries still live (their labels are off since going live; replace them with real content).
  const samples = [];
  for (const [name, file] of Object.entries(await loadData())) {
    const count = (JSON.stringify(file).match(/"sample":true/g) ?? []).length;
    if (count) samples.push(`${name} ${count}`);
  }
  if (samples.length) notes.push(`sample entries still live (to replace with real content): ${samples.join(', ')}`);
}

/**
 * Does an image carry EXIF GPS data? Supports JPEG (APP1), PNG (eXIf) and WebP (EXIF).
 * @param {Buffer} buf
 */
function hasGps(buf) {
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let o = 2;
    while (o + 4 <= buf.length && buf[o] === 0xff) {
      const marker = buf[o + 1];
      const length = buf.readUInt16BE(o + 2);
      if (marker === 0xe1 && buf.toString('latin1', o + 4, o + 10) === 'Exif\0\0') return tiffHasGps(buf, o + 10);
      if (marker === 0xda) break;
      o += 2 + length;
    }
    return false;
  }
  // PNG
  if (buf.toString('latin1', 1, 4) === 'PNG') {
    let o = 8;
    while (o + 8 <= buf.length) {
      const length = buf.readUInt32BE(o);
      if (buf.toString('latin1', o + 4, o + 8) === 'eXIf') return tiffHasGps(buf, o + 8);
      o += 12 + length;
    }
    return false;
  }
  // WebP
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') {
    let o = 12;
    while (o + 8 <= buf.length) {
      const size = buf.readUInt32LE(o + 4);
      if (buf.toString('latin1', o, o + 4) === 'EXIF') {
        const start = buf.toString('latin1', o + 8, o + 14) === 'Exif\0\0' ? o + 14 : o + 8;
        return tiffHasGps(buf, start);
      }
      o += 8 + size + (size % 2);
    }
  }
  return false;
}

/**
 * Is the GPS IFD pointer (tag 0x8825) present in IFD0?
 * @param {Buffer} buf
 * @param {number} start offset of the TIFF header
 */
function tiffHasGps(buf, start) {
  const le = buf.toString('latin1', start, start + 2) === 'II';
  const u16 = (/** @type {number} */ o) => (le ? buf.readUInt16LE(o) : buf.readUInt16BE(o));
  const u32 = (/** @type {number} */ o) => (le ? buf.readUInt32LE(o) : buf.readUInt32BE(o));
  const ifd0 = start + u32(start + 4);
  if (ifd0 + 2 > buf.length) return false;
  const count = u16(ifd0);
  for (let i = 0; i < count; i++) {
    const entry = ifd0 + 2 + i * 12;
    if (entry + 12 > buf.length) break;
    if (u16(entry) === 0x8825) return true;
  }
  return false;
}

/* ───────────────────────── report ───────────────────────── */

/** @param {number} pageCount */
function report(pageCount) {
  for (const w of warnings) console.warn(`  ⚠ ${w}`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  for (const n of notes) console.log(`  · ${n}`);
  if (errors.length) {
    console.error(`✗ check failed: ${errors.length} error${errors.length === 1 ? '' : 's'}, ${warnings.length} warning${warnings.length === 1 ? '' : 's'} (${pageCount} pages)`);
    process.exit(1);
  }
  console.log(`✓ check passed: ${pageCount} pages, ${warnings.length} warning${warnings.length === 1 ? '' : 's'}`);
}

main().catch((error) => {
  console.error(`✗ check crashed: ${error.stack ?? error.message}`);
  process.exit(1);
});
