// @ts-check
/**
 * Builds the official logo artwork (dev time only; the outputs are committed):
 *
 *   style/ISLC_Brand Kit/Web Files/**  (Illustrator SVG exports, ~360 KB each because
 *                                        Illustrator embeds its private PGF data)
 *     → src/partials/logo-data.mjs       path data for the inline logo (partials/logo.mjs)
 *     → src/assets/images/logo/*.svg     small standalone files (favicon, OG, downloads)
 *
 * Each path keeps its brand tone (blue · sky · green), never a hex value: the inline
 * logo is coloured by CSS tokens (--blue, --sky, --accent-brand), so the logo and the
 * UI share one source and a mono (white) logo is a single CSS rule.
 * The viewBox is cropped tight to the artwork.
 * The "Fervent | Faithful | Fearless" line is split out of the long logo as its own artwork
 * (partials/tagline.mjs), so the site can show the exact brand lettering.
 *
 *   npm run logos
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KIT = join(ROOT, 'style/ISLC_Brand Kit/Web Files');
const OUT_DIR = join(ROOT, 'src/assets/images/logo');

/** Official brand colours (from the kit's SVG styles). Two greens differ by 1 step; both are "green". */
const TONES = /** @type {const} */ ({ '#375BA8': 'blue', '#25B4E5': 'sky', '#9DCB3B': 'green', '#9ECC3B': 'green' });
const HEX = { blue: '#375BA8', sky: '#25B4E5', green: '#9DCB3B' };

const SOURCES = {
  long: '01-Long/Imarasprings LC_Official-Logo_Long_Full Colour-No Tagline.svg',
  longTagline: '01-Long/Imarasprings LC_Official-Logo_Long_Full Colour-With Tagline.svg',
  stacked: '02-Stacked/Imarasprings LC_Official-Logo_Stacked_Full Colour-No Tagline.svg',
  stackedTagline: '02-Stacked/Imarasprings LC_Official-Logo_Stacked_Full Colour-With Tagline.svg',
  icon: '03-Icon/Imarasprings LC_Official-Logo_Icon_Full Colour.svg',
  initials: '04-Wordmark/Imarasprings LC_Official-Logo_Initials_Full Colour.svg',
};

/** @typedef {{ d: string, tone: 'blue' | 'sky' | 'green', box: Box }} Shape */
/** @typedef {[number, number, number, number]} Box minX, minY, maxX, maxY */

/** @param {string} svg @returns {Shape[]} */
function shapes(svg) {
  /** @type {Record<string, string>} */
  const classes = {};
  for (const m of svg.matchAll(/\.(st\d+)\{fill:(#[0-9A-F]{6});\}/gi)) classes[m[1]] = m[2].toUpperCase();
  const start = svg.indexOf('<g i:extraneous');
  const end = svg.indexOf('</switch>');
  if (start < 0 || end < 0) throw new Error('Unexpected SVG structure (no Illustrator artwork group)');
  const art = svg.slice(start, end);
  if (/transform=|clip-path=|opacity/.test(art)) throw new Error('Artwork uses transforms/clips: extend build-logos.mjs');

  /** @type {Shape[]} */
  const out = [];
  for (const m of art.matchAll(/<(path|rect)\b([^>]*)\/>/g)) {
    const a = Object.fromEntries([...m[2].matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    const hex = classes[a.class];
    const tone = TONES[/** @type {keyof typeof TONES} */ (hex)];
    if (!tone) {
      if (hex === '#FFFFFF') continue;
      throw new Error(`Unknown fill ${hex} (class ${a.class})`);
    }
    const d =
      m[1] === 'rect'
        ? `M${a.x},${a.y}h${a.width}v${a.height}h-${a.width}z`
        : a.d.replace(/\s+/g, ' ').trim();
    out.push({ d, tone, box: pathBox(d) });
  }
  return out;
}

/**
 * A (slightly conservative) bounding box from a path: end points + control points.
 * @param {string} d @returns {Box}
 */
function pathBox(d) {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  let i = 0;
  let x = 0, y = 0, sx = 0, sy = 0;
  let cmd = '';
  /** @type {Box} */
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const add = (/** @type {number} */ px, /** @type {number} */ py) => {
    box[0] = Math.min(box[0], px); box[1] = Math.min(box[1], py);
    box[2] = Math.max(box[2], px); box[3] = Math.max(box[3], py);
  };
  const num = () => parseFloat(tokens[i++]);
  const counts = /** @type {Record<string, number>} */ ({ m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 });
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const lower = cmd.toLowerCase();
    const rel = cmd === lower;
    if (lower === 'z') { x = sx; y = sy; continue; }
    const n = counts[lower];
    if (n === undefined) throw new Error(`Unsupported path command ${cmd}`);
    const v = Array.from({ length: n }, num);
    const ox = rel ? x : 0, oy = rel ? y : 0;
    switch (lower) {
      case 'm': x = ox + v[0]; y = oy + v[1]; sx = x; sy = y; cmd = rel ? 'l' : 'L'; break;
      case 'l': case 't': x = ox + v[0]; y = oy + v[1]; break;
      case 'h': x = (rel ? x : 0) + v[0]; break;
      case 'v': y = (rel ? y : 0) + v[0]; break;
      case 'c': add(ox + v[0], oy + v[1]); add(ox + v[2], oy + v[3]); x = ox + v[4]; y = oy + v[5]; break;
      case 's': case 'q': add(ox + v[0], oy + v[1]); x = ox + v[2]; y = oy + v[3]; break;
      case 'a': x = ox + v[5]; y = oy + v[6]; add(x - v[0], y - v[1]); add(x + v[0], y + v[1]); break;
    }
    add(x, y);
  }
  return box;
}

/** @param {Shape[]} list @returns {Box} */
function union(list) {
  return list.reduce((b, s) => [Math.min(b[0], s.box[0]), Math.min(b[1], s.box[1]), Math.max(b[2], s.box[2]), Math.max(b[3], s.box[3])],
    /** @type {Box} */ ([Infinity, Infinity, -Infinity, -Infinity]));
}

/** @param {Box} b */
const viewBox = (b) => [b[0], b[1], b[2] - b[0], b[3] - b[1]].map((n) => +n.toFixed(2)).join(' ');

/**
 * Each path is tagged with its part: "icon" (the droplet figure: always the first four
 * shapes in the kit's files, sky · blue · green · blue) or "text" (wordmark, LIFE CHAPEL,
 * tagline), so CSS can recolour just the lettering (e.g. white text on dark).
 * @param {Shape[]} list @param {boolean} [hasIcon]
 */
function artwork(list, hasIcon = true) {
  const ICON = ['sky', 'blue', 'green', 'blue'];
  const iconFirst = hasIcon && ICON.every((tone, i) => list[i]?.tone === tone);
  if (hasIcon && !iconFirst) throw new Error('Expected the icon as the first four shapes; check the brand kit file');
  return {
    viewBox: viewBox(union(list)),
    paths: list.map(({ d, tone }, i) => ({ d, tone, part: hasIcon && i < 4 ? 'icon' : 'text' })),
  };
}

/**
 * @param {{ viewBox: string, paths: { d: string, tone: keyof typeof HEX }[] }} a @param {string} title
 * @param {string} [mono] one fill for every path (the white logo for dark backgrounds)
 */
function standalone(a, title, mono) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${a.viewBox}" role="img" aria-label="${title}">` +
    `<title>${title}</title>` +
    a.paths.map((p) => `<path fill="${mono ?? HEX[p.tone]}" d="${p.d}"/>`).join('') +
    `</svg>\n`
  );
}

async function main() {
  if (!existsSync(KIT)) throw new Error(`Brand kit not found at ${KIT}`);
  /** @type {Record<string, Shape[]>} */
  const src = {};
  for (const [key, file] of Object.entries(SOURCES)) src[key] = shapes(await readFile(join(KIT, file), 'utf8'));

  // The tagline: in the long logo it is everything right of the icon and below "LIFE CHAPEL".
  const iconRight = union(src.icon).at(2) ?? 0;
  const iconInLong = src.longTagline.filter((s) => s.box[2] <= iconRight + 40 && s.box[0] < 150);
  const iconEdge = union(iconInLong)[2];
  const text = src.longTagline.filter((s) => s.box[0] > iconEdge);
  const chapelBottom = Math.max(...text.filter((s) => s.tone === 'blue').map((s) => s.box[3]));
  const tagline = text.filter((s) => s.box[1] > chapelBottom);
  if (tagline.length < 20) throw new Error(`Tagline split looks wrong (${tagline.length} shapes)`);

  const logos = {
    long: artwork(src.long),
    longTagline: artwork(src.longTagline),
    stacked: artwork(src.stacked),
    stackedTagline: artwork(src.stackedTagline),
    icon: artwork(src.icon),
    initials: artwork(src.initials, false),
    tagline: artwork(tagline, false),
  };

  const module =
    `// @ts-check\n// Generated by tools/build-logos.mjs from the official brand kit. Do not edit.\n` +
    `/** @typedef {{ viewBox: string, paths: { d: string, tone: 'blue' | 'sky' | 'green', part: 'icon' | 'text' }[] }} LogoArt */\n` +
    `/** @type {Record<${Object.keys(logos).map((k) => `'${k}'`).join(' | ')}, LogoArt>} */\n` +
    `export const LOGOS = ${JSON.stringify(logos)};\n`;
  await writeFile(join(ROOT, 'src/partials/logo-data.mjs'), module);

  await mkdir(OUT_DIR, { recursive: true });
  const names = {
    long: 'imara-springs-logo-long.svg',
    longTagline: 'imara-springs-logo-long-tagline.svg',
    stacked: 'imara-springs-logo-stacked.svg',
    stackedTagline: 'imara-springs-logo-stacked-tagline.svg',
    icon: 'imara-springs-icon.svg',
    initials: 'imara-springs-initials.svg',
    tagline: 'fervent-faithful-fearless.svg',
  };
  for (const [key, name] of Object.entries(names)) {
    const title = key === 'tagline' ? 'Fervent, Faithful, Fearless' : 'Imara Springs Life Chapel';
    const art = logos[/** @type {keyof typeof logos} */ (key)];
    await writeFile(join(OUT_DIR, name), standalone(art, title));
    await writeFile(join(OUT_DIR, name.replace('.svg', '-white.svg')), standalone(art, title, '#FFFFFF'));
  }
  const sizes = Object.entries(logos).map(([k, a]) => `${k} ${a.paths.length}p`).join(' · ');
  console.log(`✓ logos: ${sizes} → src/partials/logo-data.mjs + src/assets/images/logo/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
