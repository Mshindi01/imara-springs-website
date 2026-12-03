// @ts-check
/*
 * The Studio (Part C1): one page per screen in assets/js/studio/schema.js, at /studio/<id>/
 * (sign in at /studio/). noindex, out of the sitemap, Disallowed in robots.txt and never
 * linked from the public site (tools/check.mjs enforces this).
 */
import { html } from '../lib/html.mjs';
import { SCREENS } from '../assets/js/studio/schema.js';
import { studioHref } from '../partials/studio-shell.mjs';

/** @returns {import('../lib/types.mjs').GeneratedPage[]} */
export function routes() {
  return SCREENS.map((s) => ({
    route: studioHref(s.id),
    meta: {
      title: `${s.title} · Studio`,
      description: `The Imara Springs Studio (prototype): ${s.intro}`.slice(0, 158),
      noindex: true,
      studio: true,
      screen: s.id,
    },
    render: () => html``,
  }));
}
