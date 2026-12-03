// @ts-check
/**
 * Media for the Studio: every media slot is "Photo or YouTube video".
 *  - Photos added here are cropped (crop.js), compressed (compress.js) and kept on this
 *    device only (IndexedDB "imara-studio"). Their value in the data is "studio-photo:<id>".
 *  - Existing pictures are the site's placeholders ("church-family"), image paths
 *    ("images/…") or YouTube links.
 */
import * as store from './store.js';
import { h, button, icon, modal, clear } from './dom.js';
import { cropPhoto } from './crop.js';
import { fileSize } from './compress.js';

/* ───────────── YouTube ───────────── */

/** @param {string | null | undefined} value */
export function youtubeId(value) {
  const v = String(value ?? '').trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const m = v.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/))([\w-]{11})/i);
  return m ? m[1] : null;
}

/**
 * The thumbnail: our own copy (npm run thumbs) when we have it, else YouTube's (the Studio
 * is a staff tool; the public site never loads YouTube images before consent).
 * @param {string} id
 */
function thumb(id) {
  const img = h('img', { alt: '', class: 's-thumb', loading: 'lazy', src: `${store.basePath()}/assets/images/video/${id}.jpg` });
  img.addEventListener('error', () => img.setAttribute('src', `https://i.ytimg.com/vi/${id}/hqdefault.jpg`), { once: true });
  return img;
}

/**
 * @param {string} id @param {string} value
 * @param {(url: string) => void} write @param {(title: string) => void} onTitle
 */
export function youtubeField(id, value, write, onTitle) {
  const vid = youtubeId(value);
  const input = h('input', { id, class: 's-input', type: 'text', inputmode: 'url', spellcheck: 'false', placeholder: 'https://youtu.be/…', value: vid && /^[\w-]{11}$/.test(String(value)) ? `https://youtu.be/${vid}` : value ?? '' });
  const preview = h('div', { class: 's-yt' });
  const show = () => {
    clear(preview);
    const v = youtubeId(input.value);
    if (v) preview.append(thumb(v), h('span', { class: 's-field__help', text: `Video ${v}` }));
  };
  show();
  input.addEventListener('change', async () => {
    write(input.value.trim());
    show();
    const v = youtubeId(input.value);
    if (!v) return;
    // YouTube's oEmbed gives the title. If the browser blocks it, the title is typed by hand.
    try {
      const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://youtu.be/${v}`)}`);
      if (res.ok) onTitle((await res.json()).title ?? '');
    } catch {
      /* type the title by hand */
    }
  });
  return h('div', { class: 's-ytfield' }, input, preview);
}

/* ───────────── this device's photos (IndexedDB) ───────────── */

const DB = 'imara-studio';
/** @returns {Promise<IDBDatabase>} */
function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('photos', { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
/** @param {'readonly' | 'readwrite'} mode @param {(s: IDBObjectStore) => IDBRequest} fn */
async function tx(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const req = fn(d.transaction('photos', mode).objectStore('photos'));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export const putPhoto = (/** @type {any} */ p) => tx('readwrite', (s) => s.put(p));
export const getPhoto = (/** @type {string} */ id) => /** @type {Promise<any>} */ (tx('readonly', (s) => s.get(id)));
export const allPhotos = () => /** @type {Promise<any[]>} */ (tx('readonly', (s) => s.getAll())).catch(() => []);
export const clearPhotos = () => tx('readwrite', (s) => s.clear()).catch(() => null);

/** @type {Map<string, string>} */
const objectUrls = new Map();

/* ───────────── resolving a value to a picture ───────────── */

/**
 * @param {any} value
 * @returns {{ kind: 'none' | 'youtube' | 'device' | 'image' | 'placeholder' | 'unknown', label: string, id?: string, src?: string }}
 */
export function describe(value) {
  if (!value) return { kind: 'none', label: 'Nothing chosen yet' };
  const v = String(value);
  const yt = /youtu/i.test(v) ? youtubeId(v) : null;
  if (yt) return { kind: 'youtube', label: 'YouTube video', id: yt };
  if (v.startsWith('studio-photo:')) return { kind: 'device', label: 'Photo added on this device', id: v.slice(13) };
  if (/^images\/placeholders\//.test(v)) return { kind: 'placeholder', label: `Placeholder: ${(v.split('/').pop() ?? v).replace(/\.svg$/, '').replace(/-/g, ' ')}`, src: `${store.basePath()}/assets/${v}` };
  if (/^images\//.test(v)) return { kind: 'image', label: v.split('/').pop() ?? v, src: `${store.basePath()}/assets/${v}` };
  const ph = (store.data().photos?.placeholders ?? []).find((/** @type {any} */ p) => p.id === v);
  if (ph) return { kind: 'placeholder', label: `Placeholder: ${ph.label}`, src: `${store.basePath()}/assets/images/placeholders/${v}.svg` };
  const photo = (store.data().photos?.photos ?? []).find((/** @type {any} */ p) => p.id === v);
  if (photo?.src) return { kind: 'image', label: photo.alt ?? v, src: `${store.basePath()}/assets/${photo.src}` };
  return { kind: 'unknown', label: v };
}

/**
 * A small picture for any media value.
 * @param {any} value
 */
export function picture(value) {
  const d = describe(value);
  if (d.kind === 'youtube' && d.id) return h('span', { class: 's-media__pic s-media__pic--video' }, thumb(d.id), h('span', { class: 's-media__play' }, icon('play')));
  if (d.src) return h('span', { class: 's-media__pic' }, h('img', { src: d.src, alt: '', loading: 'lazy' }));
  if (d.kind === 'device' && d.id) {
    const img = h('img', { alt: '' });
    const id = d.id;
    const cached = objectUrls.get(id);
    if (cached) img.setAttribute('src', cached);
    else
      getPhoto(id)
        .then((p) => {
          if (!p) return;
          const url = URL.createObjectURL(p.variants.at(-1).blob);
          objectUrls.set(id, url);
          img.setAttribute('src', url);
        })
        .catch(() => null);
    return h('span', { class: 's-media__pic' }, img);
  }
  return h('span', { class: 's-media__pic s-media__pic--empty' }, icon('image'));
}

/* ───────────── adding a photo ───────────── */

/**
 * Choose a file → crop → compress → keep on this device. Returns the new value or null.
 * @param {string} ratio
 */
export function addPhoto(ratio) {
  return new Promise((resolve) => {
    const input = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp,image/heic', hidden: true });
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      input.remove();
      if (!file) return resolve(null);
      try {
        const res = await cropPhoto(file, ratio);
        if (!res) return resolve(null);
        const id = Math.random().toString(36).slice(2, 10);
        await putPhoto({ id, ...res, createdAt: new Date().toISOString() });
        resolve(`studio-photo:${id}`);
      } catch (error) {
        console.error('[studio] photo', error);
        resolve(null);
      }
    });
    document.body.append(input);
    input.click();
  });
}

/* ───────────── the library picker ───────────── */

/** @returns {Promise<string | null>} */
async function pickFromLibrary() {
  const device = await allPhotos();
  return new Promise((resolve) => {
    /** @type {string | null} */
    let chosen = null;
    const m = modal('Choose a photo', { wide: true, onClose: () => resolve(chosen) });
    const items = [
      ...device.map((p) => ({ value: `studio-photo:${p.id}`, label: p.name })),
      ...(store.data().photos?.photos ?? []).map((/** @type {any} */ p) => ({ value: p.id, label: p.alt ?? p.id })),
      ...(store.data().photos?.placeholders ?? []).map((/** @type {any} */ p) => ({ value: p.id, label: p.label })),
    ];
    m.body.append(
      h(
        'ul',
        { class: 's-library', role: 'list' },
        items.map((it) =>
          h('li', {}, h('button', { type: 'button', class: 's-library__item', on: { click: () => ((chosen = it.value), m.close()) } }, picture(it.value), h('span', { text: it.label })))
        )
      )
    );
  });
}

/* ───────────── the media slot field ───────────── */

/**
 * @param {any} field  { ratio, photoOnly }
 * @param {any} value @param {(v: any) => void} write
 * @param {{ announce: (msg: string) => void }} ctx
 */
export function mediaField(field, value, write, ctx) {
  let current = value;
  const box = h('div', { class: 's-media' });
  const draw = () => {
    clear(box);
    const d = describe(current);
    const consent = store.data().studio?.media?.[current];
    const ytInput = h('input', { class: 's-input', type: 'text', inputmode: 'url', placeholder: 'https://youtu.be/…', 'aria-label': 'YouTube link', hidden: true });
    const ytUse = button('Use this video', { small: true, attrs: { hidden: true } });
    const set = (/** @type {any} */ v, /** @type {string} */ msg) => {
      current = v;
      write(v);
      draw();
      ctx.announce(msg);
    };
    ytUse.addEventListener('click', () => {
      if (!youtubeId(ytInput.value)) return ctx.announce('That isn’t a YouTube video link.');
      set(ytInput.value.trim(), 'Video chosen.');
    });
    box.append(
      picture(current),
      h(
        'div',
        { class: 's-media__info' },
        h('p', { class: 's-media__label', text: d.label }),
        h('p', { class: 's-field__help', text: `Shape: ${field.ratio ?? '3:2'}. Photos are cropped to fit and made lighter automatically.` }),
        d.kind === 'device' || d.kind === 'image'
          ? h('p', { class: ['s-badge', consent?.permission ? 's-badge--ok' : 's-badge--warn'], text: consent?.permission ? 'Permission recorded' : 'Record permission in Photos & media' })
          : null,
        h(
          'div',
          { class: 's-row' },
          button('Add a photo', {
            small: true,
            variant: 'primary',
            iconName: 'upload',
            on: async () => {
              const v = await addPhoto(field.ratio ?? '3:2');
              if (v) set(v, 'Photo added, cropped and made lighter.');
            },
          }),
          button('Choose from the library', {
            small: true,
            iconName: 'images',
            on: async () => {
              const v = await pickFromLibrary();
              if (v) set(v, 'Photo chosen.');
            },
          }),
          field.photoOnly
            ? null
            : button('Use a YouTube video', {
                small: true,
                iconName: 'play',
                on: () => {
                  ytInput.hidden = false;
                  ytUse.hidden = false;
                  ytInput.focus();
                },
              }),
          current ? button('Remove', { small: true, variant: 'ghost', on: () => set(null, 'Removed from this spot.') }) : null
        ),
        h('div', { class: 's-row' }, ytInput, ytUse)
      )
    );
  };
  draw();
  return box;
}

export { fileSize };
