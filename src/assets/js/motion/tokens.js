// @ts-check
/**
 * Read the motion tokens from CSS (motion.css), so JS animations use exactly
 * the same curves and durations as CSS ones. Shared by the motion and UI modules.
 */

const styles = () => getComputedStyle(document.documentElement);

/** A CSS custom property's raw value, e.g. token('--ease-in-out'). @param {string} name */
export function token(name) {
  return styles().getPropertyValue(name).trim();
}

/** A duration token in milliseconds. @param {string} name @param {number} [fallback] */
export function ms(name, fallback = 0) {
  const value = token(name);
  if (!value) return fallback;
  const n = parseFloat(value);
  return value.endsWith('ms') ? n : value.endsWith('s') ? n * 1000 : n;
}

/** The easing curve for WAAPI (falls back to a sensible curve). @param {'out' | 'in-out' | 'soft' | 'spring'} kind */
export function ease(kind) {
  return token(`--ease-${kind}`) || 'cubic-bezier(.65, 0, .35, 1)';
}

/**
 * Evaluate a cubic-bezier easing at t (for rAF-driven motion such as carousel scrolling).
 * @param {number} x1 @param {number} y1 @param {number} x2 @param {number} y2
 * @returns {(t: number) => number}
 */
export function bezier(x1, y1, x2, y2) {
  const a = (p1, p2) => 1 - 3 * p2 + 3 * p1;
  const b = (p1, p2) => 3 * p2 - 6 * p1;
  const c = (p1) => 3 * p1;
  const at = (t, p1, p2) => ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
  const slope = (t, p1, p2) => 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const s = slope(t, x1, x2);
      if (s === 0) break;
      t -= (at(t, x1, x2) - x) / s;
    }
    return at(Math.min(1, Math.max(0, t)), y1, y2);
  };
}

/** Parse "cubic-bezier(a, b, c, d)" into an easing function. @param {string} value */
export function easingFn(value) {
  const nums = value.match(/-?\d*\.?\d+/g)?.map(Number);
  return nums?.length === 4 ? bezier(nums[0], nums[1], nums[2], nums[3]) : bezier(0.65, 0, 0.35, 1);
}

/** Is reduced motion on (OS setting or the styleguide override)? */
export function prefersReduced() {
  return document.documentElement.classList.contains('reduced-motion');
}

/**
 * Run `cb` once when `el` is at least `threshold` visible.
 * @param {Element} el @param {() => void} cb @param {number} [threshold]
 */
export function onceVisible(el, cb, threshold = 0.35) {
  if (!('IntersectionObserver' in window)) return cb();
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        cb();
      }
    },
    { threshold }
  );
  io.observe(el);
}
