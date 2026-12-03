// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url, asset } from '../lib/url.mjs';
import { icon } from './icon.mjs';
import { img, resolveImage } from './figure.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').Pillar} Pillar */

/** @param {Pillar} p */
const photoKey = (p) => p.photos[0] ?? `pillar-${p.slug}`;

/**
 * The centre of the circle: the active pillar as the pamphlet wordmark (big uppercase
 * blue name) with its grey subtitle. No icon.
 * @param {Pillar} p
 */
function centre(p) {
  return html`<span class="pc__name">${p.name}</span>
    <span class="pc__subtitle">${p.subtitle}</span>`;
}

/**
 * Where node i of n sits on the orbit (0 = top, clockwise), in % of the dots box, and
 * which side its word label goes (pointing outward).
 * @param {number} i @param {number} n
 */
export function nodePosition(i, n) {
  const a = (i / n) * 2 * Math.PI;
  const x = 50 + 50 * Math.sin(a);
  const y = 50 - 50 * Math.cos(a);
  const side = y < 25 ? 'top' : y > 75 ? 'bottom' : x > 50 ? 'right' : 'left';
  return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, side };
}

/**
 * The pillars circle (DESIGN_SYSTEM §3 + §5.5): a crossfading photo ring, a white
 * centre with a slowly turning dashed orbit and one small blue node per pillar, spread
 * evenly around it (any number; computed here), each with its uppercase word.
 * ui/pillar-circle.js turns the nodes into buttons and auto-advances every 8s
 * (pausable). Without JS: a static circle showing the first pillar plus a list of the
 * pillars as links. Needs the "pillar-circle" module.
 *
 * @param {BuildContext} ctx
 * @param {{ variant?: 'home' | 'page', id?: string, interval?: number, deco?: boolean }} [opts]
 *   page: also emits a `pillarchange` event and follows /pillars/#slug deep links.
 */
export function pillarCircle(ctx, { variant = 'home', id = `pillars-${variant}`, interval = 8000, deco = true } = {}) {
  const { pillars } = ctx.data.pillars;
  const first = pillars[0];
  return html`<div${attrs({
    class: ['pc', `pc--${variant}`],
    id,
    'data-pillar-circle': variant,
    'data-interval': interval,
  })}>
    ${deco ? pillarDeco() : ''}
    <div class="pc__stage">
      <div class="pc__ring" aria-hidden="true">
        ${img(ctx, photoKey(first), { decorative: true, className: 'pc__photo is-front' })}
        ${img(ctx, photoKey(first), { decorative: true, className: 'pc__photo' })}
      </div>
      <div class="pc__centre">
        <svg class="pc__orbit" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="49.5" pathLength="100"/></svg>
        <div class="pc__content">${centre(first)}</div>
        <div class="pc__dots" role="group" aria-label="Our pillars">
          ${pillars.map((p, i) => {
            const pos = nodePosition(i, pillars.length);
            return html`<span class="pc__dot pc__dot--${pos.side}${i === 0 ? ' is-active' : ''}" style="--x: ${pos.x}%; --y: ${pos.y}%" data-index="${i}" data-name="${p.name}" aria-hidden="true">
              <svg class="pc__progress" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="18" pathLength="1"/></svg>
              <span class="pc__dot-label sr-only">${p.name}</span>
            </span>`;
          })}
        </div>
      </div>
    </div>
    <div class="pc__controls" hidden>
      <button type="button" class="pc__pause" aria-describedby="${id}-pause-hint">
        <span class="pc__pause-on">${icon('pause')}<span>Pause</span></span>
        <span class="pc__pause-off" hidden>${icon('play')}<span>Play</span></span>
      </button>
      <span class="sr-only" id="${id}-pause-hint">The pillars change every ${Math.round(interval / 1000)} seconds.</span>
    </div>
    <ul class="pc__list" role="list">
      ${pillars.map(
        (p) => html`<li><a href="${url(`/pillars/#${p.slug}`)}"><strong>${p.name}</strong> <span>${p.subtitle}</span></a></li>`
      )}
    </ul>
    ${pillars.map(
      (p) => html`<template data-pillar="${p.slug}" data-photo="${asset(resolveImage(ctx, photoKey(p)).src)}">${centre(p)}</template>`
    )}
    <p class="sr-only" data-pc-live aria-live="polite"></p>
  </div>`;
}

/**
 * The pillars as the pamphlet lists them: each name a strong blue uppercase word with its
 * grey subtitle underneath. No dots, no colours (nav menu, home, /pillars/).
 * @param {BuildContext} ctx
 * @param {{ links?: boolean, className?: string }} [opts]
 */
export function pillarWords(ctx, { links = true, className = '' } = {}) {
  const { pillars } = ctx.data.pillars;
  return html`<ul class="pillar-words ${className}" role="list">
    ${pillars.map((p) => {
      const inner = html`<span class="pillar-words__name">${p.name}</span><span class="pillar-words__sub">${p.subtitle}</span>`;
      return html`<li>${links ? html`<a class="pillar-words__item" href="${url(`/pillars/#${p.slug}`)}">${inner}</a>` : html`<span class="pillar-words__item">${inner}</span>`}</li>`;
    })}
  </ul>`;
}

/** The faint dashed circle partly off-canvas, with two small dots (Mariners). */
export function pillarDeco() {
  return html`<div class="pc-deco" aria-hidden="true">
    <svg viewBox="0 0 200 200" focusable="false"><circle cx="100" cy="100" r="99" pathLength="100"/></svg>
    <span class="pc-deco__dot pc-deco__dot--a"></span>
    <span class="pc-deco__dot pc-deco__dot--b"></span>
  </div>`;
}
