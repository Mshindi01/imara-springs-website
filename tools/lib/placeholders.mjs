// @ts-check
/**
 * Branded placeholder images (gradient + label), generated at build time from the
 * design tokens, so they follow the theme of the year. Listed in photos.json "placeholders".
 * Never stock photos.
 */

/** @typedef {import('../../src/lib/types.mjs').Placeholder} Placeholder */

/** tone → [gradient from, gradient to, text colour] as token names */
const TONES = {
  deep: ['deep', 'blue-700', 'white'],
  blue: ['blue', 'deep', 'white'],
  teal: ['teal', 'blue-700', 'white'],
  accent: ['accent', 'sky', 'deep'],
  sky: ['sky', 'leaf-50', 'deep'],
  mist: ['mist', 'leaf-50', 'deep'],
};

/** @param {string} value */
const xml = (value) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c] ?? c);

/**
 * @param {Placeholder} p
 * @param {Record<string, string>} tokens
 */
export function placeholderSvg(p, tokens) {
  const tone = TONES[p.tone] ?? TONES.deep;
  const [from, to, text] = tone.map((name) => {
    const value = tokens[name];
    if (!value) throw new Error(`Placeholder "${p.id}": unknown token --${name}`);
    return value;
  });
  const { width: w, height: h } = p;
  const min = Math.min(w, h);
  const cx = w * 0.78;
  const cy = h * 0.3;
  const r = min * 0.42;
  // A small label in the bottom-left corner, so placeholders never compete with text laid over them.
  const label = Math.max(14, Math.round(min * 0.035));
  const pad = Math.round(min * 0.06);
  const id = `g-${p.id}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(
    `Placeholder: ${p.label}`
  )}">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#${id})"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${text}" stroke-opacity=".22" stroke-width="${Math.max(2, min * 0.004)}" stroke-dasharray="${min * 0.012} ${min * 0.018}"/>
  <circle cx="${cx}" cy="${cy - r}" r="${min * 0.018}" fill="${tokens.accent}"/>
  <circle cx="${cx + r}" cy="${cy}" r="${min * 0.014}" fill="${tokens.sky}"/>
  <circle cx="${w * 0.12}" cy="${h * 1.02}" r="${min * 0.38}" fill="${text}" fill-opacity=".06"/>
  ${p.bare ? '' : `<g fill="${text}" font-family="Montserrat, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif">
    <text x="${pad}" y="${h - pad - label * 1.5}" font-size="${label * 0.75}" font-weight="700" letter-spacing="${label * 0.14}" fill-opacity=".7">PHOTO COMING SOON</text>
    <text x="${pad}" y="${h - pad}" font-size="${label}" font-weight="700" fill-opacity=".9">${xml(p.label)}</text>
  </g>`}
</svg>
`;
}
