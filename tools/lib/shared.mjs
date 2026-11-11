// @ts-check
/** Shared helpers for the build, check and serve tools (zero dependencies). */
import { readFile, readdir } from 'node:fs/promises';
import { join, dirname, sep, basename, resolve } from 'node:path';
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
 * Preview another theme without editing theme.json (docs/THEME_OF_THE_YEAR.md):
 *   THEME_FILE=docs/theme-examples/sunrise.json npm run build   (and npm run check)
 * @returns {string | null}
 */
export function themeOverride() {
  const file = process.env.THEME_FILE;
  return file ? resolve(ROOT, file) : null;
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
  const preview = themeOverride();
  if (preview) data.theme = await readJson(preview);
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

export { HEX, hexToRgb, luminance, contrast, CONTRAST_PAIRS } from '../../src/lib/color.mjs';

/**
 * Pages that are planned (CLAUDE.md §4) but built in a later phase. Links to them are
 * reported as a note instead of an error until the page exists. Remove entries as pages
 * land; the list should be empty after A5.
 * @param {any} data
 */
export function plannedRoutes(data) {
  // Every Part A page is built (A5). Add a route here while a linked page is still to come.
  void data;
  return new Set([]);
}

/** Tokens (tokens.css) with the theme of the year applied on top. */
export async function resolvedTokens() {
  const tokens = parseTokens(await readFile(join(SRC, 'assets/css/tokens.css'), 'utf8'));
  const theme = await readJson(themeOverride() ?? join(SRC, 'data/theme.json'));
  for (const key of ['accent', 'deep', 'sky']) {
    if (theme[key]) tokens[key] = theme[key];
  }
  return tokens;
}
