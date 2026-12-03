// @ts-check
/*
 * Home (/): CONTENT §3 "Home". Driven entirely by src/data/home.json: the order of
 * `sections`, `visible: false` to hide one, and each section's copy and image refs.
 * Every section is a partial in src/partials/sections/home-*.mjs.
 * The footer (section 13) comes from the layout.
 */
import { html } from '../lib/html.mjs';
import { newHereBand } from '../partials/new-here-band.mjs';
import { homeHero } from '../partials/sections/home-hero.mjs';
import { homeWaysIn } from '../partials/sections/home-ways-in.mjs';
import { homeSunday } from '../partials/sections/home-sunday.mjs';
import { homePillars } from '../partials/sections/home-pillars.mjs';
import { homeMetrics } from '../partials/sections/home-metrics.mjs';
import { homeHappening } from '../partials/sections/home-happening.mjs';
import { homeEvents } from '../partials/sections/home-events.mjs';
import { homeMissedSunday } from '../partials/sections/home-missed-sunday.mjs';
import { homeMinistries } from '../partials/sections/home-ministries.mjs';
import { homeLocations } from '../partials/sections/home-locations.mjs';
import { homeStories } from '../partials/sections/home-stories.mjs';
import { homeCta } from '../partials/sections/home-cta.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** section id → renderer */
const SECTIONS = {
  hero: homeHero,
  'ways-in': homeWaysIn,
  sunday: homeSunday,
  pillars: homePillars,
  metrics: homeMetrics,
  'new-here': (/** @type {BuildContext} */ ctx) => newHereBand(ctx),
  happening: homeHappening,
  events: homeEvents,
  'missed-sunday': homeMissedSunday,
  ministries: homeMinistries,
  locations: homeLocations,
  stories: homeStories,
  cta: homeCta,
};

/**
 * @param {BuildContext} ctx
 * @returns {import('../lib/types.mjs').PageMeta}
 */
export function meta(ctx) {
  return {
    title: ctx.data.home.meta.title,
    fullTitle: true,
    bodyClass: 'page-home',
    description: ctx.data.home.meta.description,
    newHere: false, // Home places the band right after the pillars instead
    modules: ['read-out', 'write-on', 'pillar-circle', 'chips', 'carousel', 'count-up', 'dialog'],
    // JSON-LD: the site-wide Church comes from partials/head.mjs on every page
  };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const sections = /** @type {{ id: string, visible?: boolean }[]} */ (ctx.data.home.sections).filter((s) => s.visible !== false);
  const withWays = sections.some((s) => s.id === 'ways-in');

  return html`${sections.map((s) => {
    const renderSection = /** @type {Record<string, (ctx: BuildContext, s: any, opts?: any) => unknown>} */ (SECTIONS)[s.id];
    if (!renderSection) throw new Error(`home.json: unknown section "${s.id}"`);
    return renderSection(ctx, s, { withWays });
  })}`;
}
