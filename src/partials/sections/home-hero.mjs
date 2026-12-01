// @ts-check
import { hero } from '../hero.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */

/**
 * 1 · Hero: theme-of-the-year photo (settles 1.1 → 1.0), read-out headline,
 * write-on tagline, Get Connected + Find a location.
 * @param {BuildContext} ctx
 * @param {any} s  home.json section "hero"
 * @param {{ withWays: boolean }} opts  the ways-in cards follow and overlap the bottom edge
 */
export function homeHero(ctx, s, { withWays }) {
  return hero(ctx, {
    eyebrow: s.eyebrow,
    title: s.title,
    script: s.script ?? ctx.theme.tagline,
    buttons: s.buttons,
    image: s.image ?? ctx.theme.heroImage,
    headingTag: 'h1',
    id: 'home-title',
    settle: true,
    withWays,
    logo: Boolean(s.logo),
  });
}
