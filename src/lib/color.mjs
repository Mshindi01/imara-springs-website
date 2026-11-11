// @ts-check
/** WCAG colour maths, shared by the build-time check and the styleguide. */

export const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** @param {string} hex */
export function hexToRgb(hex) {
  if (!HEX.test(hex)) throw new Error(`Not a hex colour: ${hex}`);
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** WCAG 2 relative luminance. @param {string} hex */
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio. @param {string} a @param {string} b */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Text colour pairs that must reach 4.5:1 (DESIGN_SYSTEM §1). [foreground, background, label].
 * The theme of the year can change accent / deep / sky, so these are re-checked every build.
 */
export const CONTRAST_PAIRS = [
  ['deep', 'accent', 'Get Connected button: deep text on accent'],
  ['white', 'deep', 'white text on deep'],
  ['white', 'blue', 'white text on blue'],
  ['white', 'blue-700', 'white text on blue-700'],
  ['white', 'green-700', 'white text on green-700 (Kisima card)'],
  ['on-deep', 'deep', 'body text on deep bands'],
  ['on-deep-accent', 'deep', 'accent text on deep bands'],
  ['deep', 'white', 'headlines on white'],
  ['ink', 'white', 'body text on white'],
  ['muted', 'white', 'secondary text on white'],
  ['muted', 'mist', 'secondary text on mist'],
  ['blue', 'white', 'links on white'],
  ['green-700', 'white', 'eyebrows on white'],
  ['deep', 'leaf-50', '"New here?" band text'],
  ['green-700', 'leaf-50', 'eyebrows on leaf-50'],
  ['deep', 'mist', 'headlines on mist'],
];
