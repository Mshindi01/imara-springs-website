// @ts-check
/**
 * write-on.js: handwritten phrases (Covered By Your Grace, the logo's hand lettering)
 * write themselves on, like a marker pen.
 *
 * How: the phrase is measured line by line (Range rects + a zero-size baseline probe),
 * redrawn as SVG <text> on top of the real text, and revealed through a mask. The mask
 * is one thick stroke that zig-zags up and down along each line as a slanted sine wave
 * (leaning slightly, like a hand), so letters appear stroke by stroke from left to right.
 * stroke-dashoffset is animated with WAAPI (--ease-in-out, 1.8–2.6s by phrase length).
 * An optional flourish underline draws afterwards. When done, the real text takes over
 * again (so it reflows and stays selectable); only the flourish stays in the SVG.
 *
 * Markup: <p class="script" data-write-on [data-flourish] [data-delay="500"]>Phrase</p>
 *         data-write-on="manual" → only when a script calls writeOn() (pillars circle).
 * Fallback: a soft left-to-right clip-path wipe. Reduced motion: nothing moves.
 */
import { ease, onceVisible, prefersReduced } from './tokens.js';

const SVG = 'http://www.w3.org/2000/svg';
let uid = 0;

/** @type {WeakMap<HTMLElement, { svg?: SVGSVGElement, anims: Animation[], ro?: ResizeObserver }>} */
const running = new WeakMap();
/** @type {WeakMap<HTMLElement, number>} the latest writeOn() call per element */
const latest = new WeakMap();

/**
 * @param {string} name
 * @param {Record<string, string | number>} attributes
 */
function svgEl(name, attributes = {}) {
  const node = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attributes)) node.setAttribute(k, String(v));
  return node;
}

/** Wrap the phrase in .wo-src (once) and return its single text node. @param {HTMLElement} el */
function source(el) {
  let src = /** @type {HTMLElement | null} */ (el.querySelector(':scope > .wo-src'));
  if (!src) {
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    src = document.createElement('span');
    src.className = 'wo-src';
    src.textContent = text;
    el.replaceChildren(src);
  }
  return { src, node: /** @type {Text} */ (src.firstChild) };
}

/**
 * Measure each rendered line: its text, left/right and baseline, relative to el's padding box.
 * @param {HTMLElement} el
 */
function measure(el) {
  const { src, node } = source(el);
  if (!node || !node.data) return null;
  const box = el.getBoundingClientRect();
  const ox = box.left + el.clientLeft;
  const oy = box.top + el.clientTop;

  // Baseline: a zero-size inline-block sits exactly on the first line's baseline.
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0;';
  src.prepend(probe);
  const baseline0 = probe.getBoundingClientRect().top;
  probe.remove();
  src.normalize();

  const range = document.createRange();
  /** @type {{ text: string, left: number, right: number, top: number, start: number, end: number }[]} */
  const lines = [];
  for (const m of node.data.matchAll(/\S+/g)) {
    const start = m.index ?? 0;
    range.setStart(node, start);
    range.setEnd(node, start + m[0].length);
    const r = range.getBoundingClientRect();
    const last = lines[lines.length - 1];
    if (last && Math.abs(r.top - last.top) < r.height * 0.5) {
      last.right = r.right;
      last.end = start + m[0].length;
    } else {
      lines.push({ text: '', left: r.left, right: r.right, top: r.top, start, end: start + m[0].length });
    }
  }
  if (!lines.length) return null;
  const ascent = baseline0 - lines[0].top;
  const style = getComputedStyle(el);
  return {
    fontSize: parseFloat(style.fontSize),
    style,
    width: el.clientWidth,
    height: el.clientHeight,
    lines: lines.map((l) => ({
      text: node.data.slice(l.start, l.end),
      x: l.left - ox,
      width: l.right - l.left,
      baseline: l.top + ascent - oy,
    })),
  };
}

/**
 * A slanted sine wave across each line's ink band.
 *  - the "pen" pass (wavelength ≈ ¾ em, thin, crisp): letters appear as diagonal
 *    ink strokes, up and down, leaning like the script;
 *  - the "fill" pass (fine, wide, soft) trails just behind and completes each letter.
 * @param {{ x: number, width: number, baseline: number }[]} lines
 * @param {number} size font size in px
 * @param {'pen' | 'fill'} kind
 */
function penPath(lines, size, kind) {
  const pen = kind === 'pen';
  const lambda = size * (pen ? 0.78 : 0.36);
  const top = -size * 0.86;                // capitals and ascenders of the marker hand
  const bottom = size * 0.34;              // descenders
  const amp = (bottom - top) / 2 + size * (pen ? 0.04 : 0.1);
  const slant = Math.tan(((pen ? 12 : 8) * Math.PI) / 180);
  const steps = 14;                        // samples per half wave
  let d = '';
  for (const line of lines) {
    const mid = line.baseline + (top + bottom) / 2;
    const x0 = line.x - size * 0.35;
    const x1 = line.x + line.width + size * 0.35;
    const n = Math.max(2, Math.ceil(((x1 - x0) / lambda) * 2 * steps));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + t * (x1 - x0);
      // start at the bottom, like a pen stroke coming up
      const y = mid + amp * Math.cos((2 * Math.PI * (x - x0)) / lambda);
      const xs = x + (mid - y) * slant; // lean the strokes slightly, like a hand
      d += `${i === 0 ? 'M' : 'L'}${xs.toFixed(1)} ${y.toFixed(1)}`;
    }
  }
  return { d, strokeWidth: lambda * (pen ? 0.34 : 0.95) };
}

/** A hand-drawn swash under the last line. @param {{ x: number, width: number, baseline: number }} line @param {number} size */
function flourishPath(line, size) {
  const y = line.baseline + size * 0.3;
  const x0 = line.x + line.width * 0.08;
  const x1 = line.x + line.width * 0.96;
  const w = x1 - x0;
  return (
    `M${x0.toFixed(1)} ${(y + size * 0.06).toFixed(1)}` +
    ` C${(x0 + w * 0.3).toFixed(1)} ${(y + size * 0.2).toFixed(1)} ${(x0 + w * 0.62).toFixed(1)} ${(y - size * 0.02).toFixed(1)} ${(x1 - w * 0.04).toFixed(1)} ${(y - size * 0.14).toFixed(1)}` +
    ` c${(size * 0.12).toFixed(1)} ${(-size * 0.04).toFixed(1)} ${(size * 0.16).toFixed(1)} ${(size * 0.06).toFixed(1)} ${(size * 0.02).toFixed(1)} ${(size * 0.1).toFixed(1)}`
  );
}

/** Cancel a running write-on and restore the plain text. @param {HTMLElement} el */
function reset(el) {
  const prev = running.get(el);
  if (!prev) return;
  prev.anims.forEach((a) => a.cancel());
  prev.ro?.disconnect();
  prev.svg?.remove();
  el.classList.remove('wo-writing');
  running.delete(el);
}

/** A soft left-to-right clip-path wipe (fallback). @param {HTMLElement} el @param {number} duration @param {number} delay */
function wipe(el, duration, delay) {
  el.classList.remove('wo-writing');
  el.classList.add('wo-ready');
  const anim = el.animate(
    [{ clipPath: 'inset(-30% 100% -40% -5%)' }, { clipPath: 'inset(-30% -5% -40% -5%)' }],
    { duration, delay, easing: ease('in-out'), fill: 'backwards' }
  );
  running.set(el, { anims: [anim] });
  return anim.finished.catch(() => {});
}

/**
 * Write one element on. Resolves when the text is fully written.
 * @param {HTMLElement} el
 * @param {{ delay?: number }} [opts]
 */
export async function writeOn(el, { delay } = {}) {
  const run = ++uid;
  latest.set(el, run);
  reset(el);
  if (prefersReduced()) {
    el.classList.add('wo-ready');
    return;
  }
  // Hide the phrase (not the element) right away, so nothing flashes while fonts load.
  source(el);
  el.classList.add('wo-writing', 'wo-ready');

  const wait = delay ?? Number(el.dataset.delay ?? 0);
  const text = (el.textContent ?? '').trim();
  const duration = Math.min(2600, Math.max(1800, 1500 + text.length * 30));

  try {
    const family = getComputedStyle(el).fontFamily;
    await Promise.race([document.fonts.load(`1em ${family}`, text), new Promise((r) => setTimeout(r, 1500))]);
  } catch {
    /* measure with whatever font is there */
  }
  if (latest.get(el) !== run) return; // a newer writeOn() took over while fonts loaded

  const m = measure(el);
  if (!m || !('animate' in Element.prototype)) return wipe(el, duration, wait);

  const id = `wo-${run}`;
  const { style, fontSize } = m;
  const svg = /** @type {SVGSVGElement} */ (svgEl('svg', { class: 'wo-svg', viewBox: `0 0 ${m.width} ${m.height}`, 'aria-hidden': 'true', focusable: 'false' }));
  const defs = svgEl('defs');
  const filter = svgEl('filter', { id: `${id}-soft`, x: '-10%', y: '-10%', width: '120%', height: '120%' });
  filter.append(svgEl('feGaussianBlur', { stdDeviation: (fontSize * 0.03).toFixed(2) }));
  const mask = svgEl('mask', { id: `${id}-mask`, maskUnits: 'userSpaceOnUse', x: -m.width, y: -m.height, width: m.width * 3, height: m.height * 3 });
  /** @param {'pen' | 'fill'} kind */
  const maskStroke = (kind) => {
    const p = penPath(m.lines, fontSize, kind);
    return svgEl('path', {
      d: p.d,
      fill: 'none',
      stroke: 'white',
      'stroke-width': p.strokeWidth.toFixed(1),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      pathLength: 1,
      'stroke-dasharray': '1 1',
      'stroke-dashoffset': 1,
      ...(kind === 'fill' ? { filter: `url(#${id}-soft)` } : {}),
    });
  };
  const penStroke = maskStroke('pen');
  const fillStroke = maskStroke('fill');
  mask.append(fillStroke, penStroke);
  defs.append(filter, mask);

  const ink = svgEl('g', { mask: `url(#${id}-mask)`, fill: style.color });
  ink.setAttribute(
    'style',
    `font-family:${style.fontFamily};font-size:${style.fontSize};font-weight:${style.fontWeight};font-style:${style.fontStyle};letter-spacing:${style.letterSpacing === 'normal' ? '0' : style.letterSpacing};font-kerning:${style.fontKerning}`
  );
  for (const line of m.lines) {
    const t = svgEl('text', { x: line.x.toFixed(2), y: line.baseline.toFixed(2) });
    t.textContent = line.text;
    ink.append(t);
  }
  svg.append(defs, ink);

  /** @type {SVGPathElement | null} */
  let swash = null;
  if (el.hasAttribute('data-flourish')) {
    swash = /** @type {SVGPathElement} */ (svgEl('path', {
      class: 'wo-flourish',
      d: flourishPath(m.lines[m.lines.length - 1], fontSize),
      fill: 'none',
      stroke: style.color,
      'stroke-width': Math.max(1.5, fontSize * 0.04).toFixed(2),
      'stroke-linecap': 'round',
      opacity: 0.85,
      pathLength: 1,
      'stroke-dasharray': '1 1',
      'stroke-dashoffset': 1,
    }));
    svg.append(swash);
  }

  el.append(svg);
  /** @type {{ svg: SVGSVGElement, anims: Animation[], ro?: ResizeObserver }} */
  const job = { svg, anims: [] };
  running.set(el, job);

  // The pen leads; the fill follows ~15% behind and finishes a little later.
  const lag = duration * 0.15;
  const easing = ease('in-out');
  const lead = penStroke.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration, delay: wait, easing, fill: 'forwards' });
  const write = fillStroke.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: duration * 0.95, delay: wait + lag, easing, fill: 'forwards' });
  job.anims.push(lead, write);

  try {
    await write.finished;
  } catch {
    return; // cancelled (replay or reset)
  }

  // Hand over to the real text: identical glyphs, so the swap is invisible.
  el.classList.remove('wo-writing');
  ink.remove();
  defs.remove();

  if (swash) {
    const draw = swash.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 800,
      delay: 400,
      easing: ease('out'),
      fill: 'forwards',
    });
    job.anims.push(draw);
    // Keep the flourish under the text if the layout changes.
    if ('ResizeObserver' in window) {
      let w = el.clientWidth;
      job.ro = new ResizeObserver(() => {
        if (el.clientWidth === w) return;
        w = el.clientWidth;
        const again = measure(el);
        if (!again || !swash) return;
        svg.setAttribute('viewBox', `0 0 ${again.width} ${again.height}`);
        swash.setAttribute('d', flourishPath(again.lines[again.lines.length - 1], again.fontSize));
      });
      job.ro.observe(el);
    }
  } else {
    svg.remove();
  }
}

/** Replay (motion lab). @param {HTMLElement} el */
export function replay(el) {
  return writeOn(el, { delay: 0 });
}

/**
 * The logo tagline artwork (partials/tagline.mjs): "FERVENT | FAITHFUL | FEARLESS".
 * The <img> stays hidden from the first paint (motion.css), then the cached SVG is
 * inlined so each LETTER can be written on, left to right, like a marker pen: every
 * letter wipes in from the left with a small rise (≈420ms, --ease-out, 60ms apart),
 * with a short breath at each green divider (≈2.4s in all).
 * If the SVG can't be read, the whole image wipes in instead.
 * @param {HTMLImageElement} img
 */
async function writeOnArt(img) {
  const delay = Number(img.dataset.delay ?? 0);
  const easing = ease('out');
  /** @type {SVGSVGElement | null} */
  let svg = null;
  try {
    const res = await fetch(img.currentSrc || img.src);
    const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml');
    const parsed = doc.documentElement;
    if (parsed && parsed.nodeName === 'svg') svg = /** @type {SVGSVGElement} */ (document.importNode(parsed, true));
  } catch {
    /* fall back to the wipe below */
  }

  if (!svg) {
    img.classList.add('wo-ready');
    img.animate([{ clipPath: 'inset(-20% 100% -20% -2%)' }, { clipPath: 'inset(-20% -2% -20% -2%)' }], {
      duration: 2200,
      delay,
      easing: ease('in-out'),
      fill: 'backwards',
    });
    return;
  }

  // The inline SVG takes the image's place: same class, size and accessible name.
  svg.querySelector('title')?.remove();
  svg.setAttribute('class', `${img.className} tagline-art`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', img.alt);
  svg.setAttribute('width', String(img.width));
  svg.setAttribute('height', String(img.height));
  svg.setAttribute('focusable', 'false');
  const paths = /** @type {SVGPathElement[]} */ ([...svg.querySelectorAll('path')]);
  img.replaceWith(svg);

  let t = delay;
  paths.forEach((path) => {
    const divider = /9DCB3B/i.test(path.getAttribute('fill') ?? '');
    if (divider) t += 160; // a breath before the divider…
    path.animate(
      [
        { opacity: 0, clipPath: 'inset(-10% 100% -10% -10%)', transform: 'translateY(12%)' },
        { opacity: 1, clipPath: 'inset(-10% -10% -10% -10%)', transform: 'none' },
      ],
      { duration: divider ? 300 : 420, delay: t, easing, fill: 'backwards' }
    );
    t += divider ? 220 : 60; // …and after it
  });
}

/** @param {{ reducedMotion: boolean }} ctx */
export function init(ctx) {
  for (const el of document.querySelectorAll('img[data-write-on-art]')) {
    const img = /** @type {HTMLImageElement} */ (el);
    // motion.css keeps it hidden from the first paint until it writes on (no flash).
    if (ctx.reducedMotion || !('animate' in Element.prototype)) {
      img.classList.add('wo-ready');
      continue;
    }
    onceVisible(img, () => writeOnArt(img), 0.5);
  }
  for (const el of document.querySelectorAll('[data-write-on]')) {
    if (!(el instanceof HTMLElement)) continue;
    if (ctx.reducedMotion || el.dataset.writeOn === 'manual') {
      el.classList.add('wo-ready');
      continue;
    }
    onceVisible(el, () => writeOn(el), 0.5);
  }
}
