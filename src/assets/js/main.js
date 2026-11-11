// @ts-check
/**
 * Entry point (loaded as a module on every page).
 *
 * 1. Marks the page as JS-enabled (`html.js`; boot.js usually did this already).
 * 2. Tracks prefers-reduced-motion (`html.reduced-motion`, live).
 * 3. Loads ONLY the modules the page declares:
 *      <body data-modules="reveal read-out pillar-circle">
 *
 * Module contract: each file in MODULES exports `init(context)`:
 *   context.reducedMotion          boolean, current preference
 *   context.onReducedMotionChange  (cb: (reduced: boolean) => void) => void
 */

const root = document.documentElement;
root.classList.remove('no-js');
root.classList.add('js');

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
/** @type {Set<(reduced: boolean) => void>} */
const motionListeners = new Set();

function syncMotion() {
  root.classList.toggle('reduced-motion', motionQuery.matches);
  motionListeners.forEach((cb) => cb(motionQuery.matches));
}
syncMotion();
motionQuery.addEventListener('change', syncMotion);

/**
 * Module name → path (relative to this file). Modules are added as phases build them:
 * A2: reveal, read-out, write-on, crossfade, carousel, header, pillar-circle.
 * @type {Record<string, string>}
 */
const MODULES = {};

/** @typedef {{ reducedMotion: boolean, onReducedMotionChange: (cb: (reduced: boolean) => void) => void }} ModuleContext */

/** @returns {ModuleContext} */
function moduleContext() {
  return {
    get reducedMotion() {
      return motionQuery.matches;
    },
    onReducedMotionChange: (cb) => {
      motionListeners.add(cb);
    },
  };
}

const requested = (document.body.dataset.modules ?? '').split(/\s+/).filter(Boolean);

for (const name of new Set(requested)) {
  const path = Object.hasOwn(MODULES, name) ? MODULES[name] : undefined;
  if (!path) {
    console.warn(`[main] Unknown module "${name}" in data-modules.`);
    continue;
  }
  import(path)
    .then((mod) => mod.init?.(moduleContext()))
    .catch((error) => console.error(`[main] Module "${name}" failed to load.`, error));
}
