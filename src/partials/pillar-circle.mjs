// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url, asset } from '../lib/url.mjs';
import { stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { img, resolveImage } from './figure.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').Pillar} Pillar */

/** @param {Pillar} p */
const photoKey = (p) => p.photos[0] ?? `pillar-${p.slug}`;

/**
 * The centre content of one pillar (icon, serif name, script tagline).
 * @param {Pillar} p
 * @param {{ manual?: boolean }} [opts]
 */
function centre(p, { manual = true } = {}) {
  return html`<span class="pc__icon" style="--dot: var(--${p.color})" aria-hidden="true">${icon(p.icon)}</span>
    <span class="pc__name">${p.name}</span>
    <span class="pc__tagline script" data-write-on="${manual ? 'manual' : ''}">${stripDraft(p.tagline)}</span>`;
}

/**
 * The pillars circle (DESIGN_SYSTEM §3 + §5.5): a crossfading photo ring, a white
 * centre with a slowly turning dashed orbit and four pillar dots (N/E/S/W).
 * ui/pillar-circle.js turns the dots into buttons, auto-advances every 8s (pausable),
 * and writes the tagline on. Without JS: a static circle showing the first pillar
 * plus a list of the four pillars as links. Needs the "pillar-circle" module.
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
        <div class="pc__content" style="--dot: var(--${first.color})">${centre(first, { manual: true })}</div>
        <div class="pc__dots" role="group" aria-label="Our pillars">
          ${pillars.map(
            (p, i) => html`<span class="pc__dot pc__dot--${p.position}${i === 0 ? ' is-active' : ''}" style="--dot: var(--${p.color})" data-index="${i}" data-name="${p.name}" aria-hidden="true">
              <svg class="pc__progress" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="18" pathLength="1"/></svg>
              <span class="pc__dot-label">${p.name}</span>
            </span>`
          )}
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
        (p) => html`<li><a href="${url(`/pillars/#${p.slug}`)}" style="--dot: var(--${p.color})"><span class="dot" aria-hidden="true"></span><strong>${p.name}</strong> ${stripDraft(p.tagline)}</a></li>`
      )}
    </ul>
    ${pillars.map(
      (p) => html`<template data-pillar="${p.slug}" data-color="${p.color}" data-photo="${asset(resolveImage(ctx, photoKey(p)).src)}">${centre(p)}</template>`
    )}
    <p class="sr-only" data-pc-live aria-live="polite"></p>
  </div>`;
}

/** The faint dashed circle partly off-canvas, with two small coloured dots (Mariners). */
export function pillarDeco() {
  return html`<div class="pc-deco" aria-hidden="true">
    <svg viewBox="0 0 200 200" focusable="false"><circle cx="100" cy="100" r="99" pathLength="100"/></svg>
    <span class="pc-deco__dot pc-deco__dot--a"></span>
    <span class="pc-deco__dot pc-deco__dot--b"></span>
  </div>`;
}
