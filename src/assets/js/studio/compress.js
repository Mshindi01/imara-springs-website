// @ts-check
/**
 * Image compression in the browser, before anything is stored: every photo added in the
 * Studio is cropped to its slot, resized to the sizes the website needs (never enlarged)
 * and re-encoded as WebP (JPEG where the browser can't make WebP). Drawing on a canvas
 * also drops the camera data (EXIF, including GPS location). C2 repeats this on the server.
 */

/** Widths per slot shape: wide slots need a bigger first size. @param {number} ratio */
export const sizesFor = (ratio) => (ratio >= 1.7 ? [2400, 1600, 800] : [1600, 800]);

/**
 * @param {HTMLCanvasElement} canvas @param {string} type @param {number} quality
 * @returns {Promise<Blob | null>}
 */
const toBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/**
 * @typedef {{ w: number, h: number, size: number, type: string, blob: Blob }} Variant
 */

/**
 * @param {ImageBitmap} bitmap
 * @param {{ x: number, y: number, w: number, h: number }} frame  the crop, in source pixels
 * @param {number[]} sizes  target widths, largest first
 * @returns {Promise<Variant[]>}
 */
export async function compressImage(bitmap, frame, sizes) {
  const ratio = frame.w / frame.h;
  const widths = [...new Set(sizes.map((w) => Math.min(w, Math.round(frame.w))))].sort((a, b) => b - a);
  /** @type {Variant[]} */
  const out = [];
  for (const w of widths) {
    const h = Math.round(w / ratio);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    if (!g) throw new Error('No canvas');
    g.imageSmoothingQuality = 'high';
    g.drawImage(bitmap, frame.x, frame.y, frame.w, frame.h, 0, 0, w, h);
    let blob = await toBlob(canvas, 'image/webp', 0.8);
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', 0.82);
    if (!blob) throw new Error('Could not compress the photo');
    out.push({ w, h, size: blob.size, type: blob.type, blob });
  }
  return out;
}

/** "4.2 MB", "310 KB" @param {number} bytes */
export function fileSize(bytes) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
