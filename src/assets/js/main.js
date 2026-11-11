// @ts-check
/**
 * Entry point (loaded as a module on every page).
 *
 * 1. Marks the page as JS-enabled (`html.js`; boot.js usually did this already) and
 *    `html.motion-ok` (cancels the CSS failsafe that reveals content if JS never runs).
 * 2. Tracks reduced motion (`html.reduced-motion`): the OS setting, or the styleguide
 *    toggle (a `motion-override` event on document with detail true / false / null).
 * 3. Loads ONLY the modules the page declares: <body data-modules="reveal read-out">
 *
 * Module contract: each file exports `init(context)`:
 *   context.reducedMotion          boolean, current preference
 *   context.onReducedMotionChange  (cb: (reduced: boolean) => void) => void
 */

const root = document.documentElement;
root.classList.remove('no-js');
root.classList.add('js', 'motion-ok');

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
/** @type {boolean | null} */
let override = null;
/** @type {Set<(reduced: boolean) => void>} */
const listeners = new Set();
const isReduced = () => (override ?? motionQuery.matches);

function syncMotion() {
  const reduced = isReduced();
  root.classList.toggle('reduced-motion', reduced);
  listeners.forEach((cb) => cb(reduced));
}
syncMotion();
motionQuery.addEventListener('change', syncMotion);
document.addEventListener('motion-override', (event) => {
  override = /** @type {CustomEvent} */ (event).detail ?? null;
  syncMotion();
});

/** Module name → path (relative to this file). */
/** @type {Record<string, string>} */
const MODULES = {
  reveal: './motion/reveal.js',
  'read-out': './motion/read-out.js',
  'write-on': './motion/write-on.js',
  carousel: './ui/carousel.js',
  header: './ui/header.js',
  'pillar-circle': './ui/pillar-circle.js',
  tabs: './ui/tabs.js',
  chips: './ui/chips.js',
  facade: './ui/facade.js',
  forms: './ui/forms.js',
  styleguide: './ui/styleguide.js',
};

/** @typedef {{ reducedMotion: boolean, onReducedMotionChange: (cb: (reduced: boolean) => void) => void }} ModuleContext */

/** @type {ModuleContext} */
const context = {
  get reducedMotion() {
    return isReduced();
  },
  onReducedMotionChange: (cb) => {
    listeners.add(cb);
  },
};

const requested = (document.body.dataset.modules ?? '').split(/\s+/).filter(Boolean);

for (const name of new Set(requested)) {
  const path = Object.hasOwn(MODULES, name) ? MODULES[name] : undefined;
  if (!path) {
    console.warn(`[main] Unknown module "${name}" in data-modules.`);
    continue;
  }
  import(path)
    .then((mod) => mod.init?.(context))
    .catch((error) => {
      // Never leave content hidden because an enhancement failed.
      root.classList.add('motion-failed');
      console.error(`[main] Module "${name}" failed to load.`, error);
    });
}
