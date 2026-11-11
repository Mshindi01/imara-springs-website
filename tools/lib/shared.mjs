// @ts-check
/** Shared helpers for the build, check and serve tools (zero dependencies). */
import { readFile, readdir } from 'node:fs/promises';
import { join, dirname, sep, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SRC = join(ROOT, 'src');
export const DIST = join(ROOT, 'dist');

/** @param {string} path */
export const toPosix = (path) => path.split(sep).join('/');

/** @param {string} file */
export async function readJson(file) {
  // Strip a UTF-8 BOM: Windows editors (Notepad, PowerShell) often add one.
  const text = (await readFile(file, 'utf8')).replace(/^﻿/, '');
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Invalid JSON in ${file}: ${/** @type {Error} */ (error).message}`);
  }
}

/**
 * All files under a directory (absolute paths), sorted.
 * @param {string} dir
 * @returns {Promise<string[]>}
 */
export async function walk(dir) {
  /** @type {string[]} */
  const out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

/**
 * Every src/data/*.json, keyed by file name (site, theme, pillars, …).
 * @returns {Promise<import('../../src/lib/types.mjs').SiteData>}
 */
export async function loadData() {
  /** @type {Record<string, any>} */
  const data = {};
  for (const file of await walk(join(SRC, 'data'))) {
    if (!file.endsWith('.json')) continue;
    data[basename(file, '.json')] = await readJson(file);
  }
  for (const required of ['site', 'theme']) {
    if (!data[required]) throw new Error(`Missing src/data/${required}.json`);
  }
  return /** @type {any} */ (data);
}

/**
 * Custom properties declared in a stylesheet: { deep: '#0E2A4F', … } (first declaration wins).
 * @param {string} css
 */
export function parseTokens(css) {
  /** @type {Record<string, string>} */
  const tokens = {};
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of clean.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    if (!(match[1] in tokens)) tokens[match[1]] = match[2].trim();
  }
  return tokens;
}

export const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** @param {string} hex */
export function hexToRgb(hex) {
  if (!HEX.test(hex)) throw new Error(`Not a hex colour: ${hex}`);
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** WCAG 2 relative luminance. @param {string} hex */
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio. @param {string} a @param {string} b */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Text colour pairs that must reach 4.5:1 (DESIGN_SYSTEM §1). [foreground, background].
 * The theme of the year can change accent / deep / sky, so these are re-checked every build.
 */
export const CONTRAST_PAIRS = [
  ['deep', 'accent', 'Get Connected button: deep text on accent'],
  ['white', 'deep', 'white text on deep'],
  ['white', 'blue', 'white text on blue'],
  ['white', 'blue-700', 'white text on blue-700'],
  ['on-deep', 'deep', 'body text on deep bands'],
  ['on-deep-accent', 'deep', 'accent text on deep bands'],
  ['deep', 'white', 'headlines on white'],
  ['ink', 'white', 'body text on white'],
  ['muted', 'white', 'secondary text on white'],
  ['muted', 'mist', 'secondary text on mist'],
  ['blue', 'white', 'links on white'],
  ['green-700', 'white', 'eyebrows on white'],
  ['deep', 'leaf-50', '"New here?" band text'],
  ['deep', 'mist', 'headlines on mist'],
];

/** Tokens (tokens.css) with the theme of the year applied on top. */
export async function resolvedTokens() {
  const tokens = parseTokens(await readFile(join(SRC, 'assets/css/tokens.css'), 'utf8'));
  const theme = await readJson(join(SRC, 'data/theme.json'));
  for (const key of ['accent', 'deep', 'sky']) {
    if (theme[key]) tokens[key] = theme[key];
  }
  return tokens;
}
