// @ts-check
/*
 * Home (/): CONTENT §3 "Home". Driven entirely by src/data/home.json: the order of
 * `sections`, `visible: false` to hide one, and each section's copy and image refs.
 * Every section is a partial in src/partials/sections/home-*.mjs.
 * The footer (section 13) comes from the layout.
 */
import { html } from '../lib/html.mjs';
import { absoluteUrl, absoluteAsset, hasAsset } from '../lib/url.mjs';
import { isKnown } from '../lib/format.mjs';
import { newHereBand } from '../partials/new-here-band.mjs';
import { homeHero } from '../partials/sections/home-hero.mjs';
import { homeWaysIn } from '../partials/sections/home-ways-in.mjs';
import { homeSunday } from '../partials/sections/home-sunday.mjs';
import { homePillars } from '../partials/sections/home-pillars.mjs';
import { homeHappening } from '../partials/sections/home-happening.mjs';
import { homeMissedSunday } from '../partials/sections/home-missed-sunday.mjs';
import { homeMinistries } from '../partials/sections/home-ministries.mjs';
import { homeLocations } from '../partials/sections/home-locations.mjs';
import { homeStories } from '../partials/sections/home-stories.mjs';
import { homeNewsletter } from '../partials/sections/home-newsletter.mjs';
import { homeCta } from '../partials/sections/home-cta.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** section id → renderer */
const SECTIONS = {
  hero: homeHero,
  'ways-in': homeWaysIn,
  sunday: homeSunday,
  pillars: homePillars,
  'new-here': (/** @type {BuildContext} */ ctx) => newHereBand(ctx),
  happening: homeHappening,
  'missed-sunday': homeMissedSunday,
  ministries: homeMinistries,
  locations: homeLocations,
  stories: homeStories,
  newsletter: homeNewsletter,
  cta: homeCta,
};

/**
 * @param {BuildContext} ctx
 * @returns {import('../lib/types.mjs').PageMeta}
 */
export function meta(ctx) {
  const { site } = ctx;
  const sameAs = site.social.filter((s) => isKnown(s.url)).map((s) => s.url);
  return {
    title: ctx.data.home.meta.title,
    fullTitle: true,
    description: ctx.data.home.meta.description,
    newHere: false, // Home places the band right after the pillars instead
    modules: ['read-out', 'write-on', 'pillar-circle', 'chips', 'carousel', 'forms'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Church',
      name: site.name,
      alternateName: site.shortName,
      url: absoluteUrl('/'),
      description: site.description,
      slogan: site.tagline,
      ...(hasAsset('images/og-default.png') ? { image: absoluteAsset('images/og-default.png') } : {}),
      ...(sameAs.length ? { sameAs } : {}),
      // logo: added when the official logo files arrive (Part B, brand-assets)
    },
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
