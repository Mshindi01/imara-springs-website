// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { asset } from '../lib/url.mjs';
import { LOGOS } from './logo-data.mjs';

/**
 * "FERVENT | FAITHFUL | FEARLESS": the exact hand lettering from the official logo
 * (split out of the long logo by tools/build-logos.mjs). An <img>, so the ~40 KB of
 * hand-drawn outlines download once and are cached on every page.
 *
 * Motion (write-on module): it writes itself on word by word (a left-to-right clip,
 * pausing at each green divider). Without JS or with reduced motion it simply shows.
 *
 * @param {{ className?: string, white?: boolean, animate?: boolean, delay?: number, height?: number }} [opts]
 *   white: the all-white version (on photos); default is sky + green, as in the logo
 *   height: intrinsic height hint in px (CSS sets the real size)
 */
export function tagline({ className, white = false, animate = true, delay, height = 28 } = {}) {
  const [, , w, h] = LOGOS.tagline.viewBox.split(' ').map(Number);
  const file = white ? 'images/logo/fervent-faithful-fearless-white.svg' : 'images/logo/fervent-faithful-fearless.svg';
  return html`<img${attrs({
    class: ['tagline', className],
    src: asset(file),
    alt: 'Fervent, Faithful, Fearless',
    width: Math.round((w / h) * height),
    height,
    decoding: 'async',
    'data-write-on-art': animate ? '' : null,
    'data-delay': animate && delay ? delay : null,
  })}>`;
}

/**
 * Is this text the church tagline (any separators)? Then show the logo lettering instead.
 * @param {string} text
 */
export function isTagline(text) {
  return text.toLowerCase().replace(/[^a-z]+/g, ' ').trim() === 'fervent faithful fearless';
}
