// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { asset } from '../lib/url.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * Resolve an image key: a real photo id (photos.json "photos"), a placeholder id
 * (photos.json "placeholders"), or a path inside assets/ ("images/…").
 * @param {BuildContext} ctx
 * @param {string} key
 * @returns {{ src: string, width?: number, height?: number, alt: string, placeholder: boolean, widths?: number[] }}
 */
export function resolveImage(ctx, key) {
  const photo = ctx.data.photos.photos.find((p) => p.id === key);
  if (photo) return { src: photo.file, width: photo.width, height: photo.height, alt: photo.alt, placeholder: false, widths: photo.widths };
  const id = key.replace(/^images\/placeholders\/|\.svg$/g, '');
  const ph = ctx.data.photos.placeholders.find((p) => p.id === id);
  if (ph) {
    return { src: `images/placeholders/${ph.id}.svg`, width: ph.width, height: ph.height, alt: `Placeholder image: ${ph.label}`, placeholder: true };
  }
  if (key.startsWith('images/')) return { src: key, alt: '', placeholder: false };
  throw new Error(`Unknown image "${key}" (not in photos.json)`);
}

/**
 * An <img> with lazy loading and intrinsic size.
 * @param {BuildContext} ctx
 * @param {string} key
 * @param {{ alt?: string, className?: string, eager?: boolean, decorative?: boolean, sizes?: string }} [opts]
 */
export function img(ctx, key, { alt, className, eager = false, decorative = false, sizes = '100vw' } = {}) {
  const image = resolveImage(ctx, key);
  if (image.widths?.length) return picture(image, { alt: decorative ? '' : alt ?? image.alt, className, eager, sizes });
  return html`<img${attrs({
    class: className,
    src: asset(image.src),
    width: image.width,
    height: image.height,
    alt: decorative ? '' : alt ?? image.alt,
    loading: eager ? 'eager' : 'lazy',
    fetchpriority: eager ? 'high' : null,
    decoding: 'async',
  })}>`;
}

/**
 * A real photo exported in several widths and formats (docs/IMAGES.md):
 * photos.json { "file": "images/photos/sunday.jpg", "widths": [480, 960, 1600] } expects
 * sunday-480.avif / .webp / .jpg (and the same for 960, 1600) next to it. asset() fails
 * the build if one is missing.
 * @param {{ src: string, width?: number, height?: number, widths?: number[] }} image
 * @param {{ alt: string, className?: string, eager: boolean, sizes: string }} opts
 */
function picture(image, { alt, className, eager, sizes }) {
  const base = image.src.replace(/.[a-z0-9]+$/i, '');
  const ext = image.src.slice(base.length);
  const widths = [...(image.widths ?? [])].sort((a, b) => a - b);
  const set = (/** @type {string} */ e) => widths.map((w) => `${asset(`${base}-${w}${e}`)} ${w}w`).join(', ');
  return html`<picture>
    <source type="image/avif" srcset="${set('.avif')}" sizes="${sizes}">
    <source type="image/webp" srcset="${set('.webp')}" sizes="${sizes}">
    <img${attrs({
      class: className,
      src: asset(`${base}-${widths[widths.length - 1]}${ext}`),
      srcset: set(ext),
      sizes,
      width: image.width,
      height: image.height,
      alt,
      loading: eager ? 'eager' : 'lazy',
      fetchpriority: eager ? 'high' : null,
      decoding: 'async',
    })}>
  </picture>`;
}

/**
 * A figure with an optional caption.
 * @param {BuildContext} ctx
 * @param {string} key
 * @param {{ alt?: string, caption?: string, className?: string, ratio?: string }} [opts]
 */
export function figure(ctx, key, { alt, caption, className, ratio } = {}) {
  return html`<figure${attrs({ class: ['figure', className], style: ratio ? `--ratio: ${ratio}` : null })}>
    ${img(ctx, key, { alt })}
    ${caption ? html`<figcaption>${caption}</figcaption>` : ''}
  </figure>`;
}
