// @ts-check
/**
 * count-up.js: numbers that ROLL in, like an odometer (home metrics).
 *
 * Markup: <p data-count-up>…<span class="metric-card__number">1,500</span>…</p>
 * Each digit becomes a column with a strip of 0–9 twice over; when the number is half
 * on screen every strip spins up and settles on its digit (WAAPI, --ease-out), the
 * columns staggered left to right so it reads like a counter rolling to a stop.
 * The real number stays in the DOM for screen readers (.sr-only); the strips are
 * aria-hidden. Reduced motion or no JS: the final number simply shows.
 */
import { ease, onceVisible } from './tokens.js';

/** @param {string} text */
function build(text) {
  const odo = document.createElement('span');
  odo.className = 'odo';
  odo.setAttribute('aria-hidden', 'true');
  /** @type {{ strip: HTMLElement, digit: number }[]} */
  const strips = [];
  for (const ch of text) {
    if (!/\d/.test(ch)) {
      const sep = document.createElement('span');
      sep.className = 'odo__sep';
      sep.textContent = ch;
      odo.append(sep);
      continue;
    }
    const col = document.createElement('span');
    col.className = 'odo__col';
    const strip = document.createElement('span');
    strip.className = 'odo__strip';
    for (let i = 0; i < 20; i++) {
      const cell = document.createElement('span');
      cell.textContent = String(i % 10);
      strip.append(cell);
    }
    col.append(strip);
    odo.append(col);
    strips.push({ strip, digit: Number(ch) });
  }
  return { odo, strips };
}

/** @param {{ reducedMotion: boolean }} ctx */
export function init(ctx) {
  if (ctx.reducedMotion || !('animate' in Element.prototype)) return;
  for (const el of document.querySelectorAll('[data-count-up] .metric-card__number')) {
    const target = /** @type {HTMLElement} */ (el);
    const text = (target.textContent ?? '').trim();
    if (!/\d/.test(text)) continue;
    const { odo, strips } = build(text);
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text;
    target.replaceChildren(sr, odo);

    onceVisible(
      target,
      () => {
        const easing = ease('out');
        strips.forEach(({ strip, digit }, i) => {
          // Land on the second pass of 0–9, so every column spins at least once.
          const end = `translateY(-${10 + digit}em)`;
          const anim = strip.animate([{ transform: 'translateY(0)' }, { transform: end }], {
            duration: 1500 + i * 180,
            delay: i * 90,
            easing,
            fill: 'forwards',
          });
          anim.finished
            .then(() => {
              strip.style.transform = end;
              anim.cancel();
            })
            .catch(() => {});
        });
      },
      0.5
    );
  }
}
