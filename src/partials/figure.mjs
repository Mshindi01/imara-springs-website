// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { asset } from '../lib/url.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * Resolve an image key: a real photo id (photos.json "photos"), a placeholder id
 * (photos.json "placeholders"), or a path inside assets/ ("images/…").
 * @param {BuildContext} ctx
 * @param {string} key
 * @returns {{ src: string, width?: number, height?: number, alt: string, placeholder: boolean }}
 */
export function resolveImage(ctx, key) {
  const photo = ctx.data.photos.photos.find((p) => p.id === key);
  if (photo) return { src: photo.file, alt: photo.alt, placeholder: false };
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
export function img(ctx, key, { alt, className, eager = false, decorative = false } = {}) {
  const image = resolveImage(ctx, key);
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
