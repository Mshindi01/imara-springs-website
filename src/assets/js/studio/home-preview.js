// @ts-check
/**
 * The slim live preview for the Home screen: a sketch of the home page, top to bottom,
 * drawn from the draft (so it changes as you type). The section you're editing is
 * highlighted, and the part of it you're typing into (headline, buttons, photo…) glows.
 * It's a visual aid only (aria-hidden): the list beside it is the real, accessible editor.
 */
import * as store from './store.js';
import { h } from './dom.js';
import { HOME_SECTION_NAMES } from './schema.js';
import { describe } from './media.js';

const cut = (/** @type {any} */ v, n = 70) => {
  const s = String(v ?? '').replace(/<[^>]*>/g, '').trim();
  return s.length > n ? `${s.slice(0, n)}…` : s;
};

/** One labelled part of a section. @param {string} key @param {string} cls @param {any} text */
const part = (key, cls, text) => (text ? h('span', { class: `mp__${cls}`, 'data-part': key, text: cut(text) }) : null);

/** @param {any} media @param {string} key */
function mediaPart(media, key) {
  if (!media) return null;
  const d = describe(media);
  return h('span', { class: 'mp__media', 'data-part': key, text: d.kind === 'youtube' ? '▶ Video' : 'Photo' });
}

/** @param {any} b @param {string} key @param {boolean} [primary] */
const pill = (b, key, primary) => (b?.label ? h('span', { class: ['mp__pill', primary && 'mp__pill--main'], 'data-part': key, text: cut(b.label, 24) }) : null);

/** @param {any} s */
function body(s) {
  switch (s.id) {
    case 'hero':
      return [
        mediaPart(s.image, 'image'),
        part('eyebrow', 'eyebrow', s.eyebrow),
        part('title', 'title', s.title),
        part('script', 'script', s.script),
        h('span', { class: 'mp__row', 'data-part': 'buttons' }, (s.buttons ?? []).map((/** @type {any} */ b, /** @type {number} */ i) => pill(b, 'buttons', i === 0))),
      ];
    case 'ways-in':
      return [h('span', { class: 'mp__tiles', 'data-part': 'items' }, (s.items ?? []).map((/** @type {any} */ it) => h('span', { class: 'mp__tile', text: cut(it.title, 18) })))];
    case 'metrics':
      return [
        part('eyebrow', 'eyebrow', s.eyebrow),
        part('statement', 'text', s.statement),
        h('span', { class: 'mp__nums', 'data-part': 'items' }, (s.items ?? []).map((/** @type {any} */ it) => h('span', { class: 'mp__num' }, h('b', { text: `${it.value ?? ''}${it.suffix ?? ''}` }), cut(it.label, 14)))),
        mediaPart(s.media, 'media'),
      ];
    case 'pillars':
      return [
        part('eyebrow', 'eyebrow', s.eyebrow),
        part('title', 'title', s.title),
        h('span', { class: 'mp__circle', 'aria-hidden': 'true' }, (store.get('pillars.pillars') ?? []).map(() => h('i'))),
        part('text', 'text', s.text),
        pill(s.button, 'button', true),
      ];
    case 'new-here':
      return [h('span', { class: 'mp__text', text: cut(store.get('site.cta.newHere.text')) })];
    case 'cta':
      return [part('script', 'script', s.script), part('title', 'title', s.title), pill(s.button, 'button', true)];
    default: {
      const n = Math.min(Number(s.count) || 3, 4);
      return [
        part('eyebrow', 'eyebrow', s.eyebrow),
        part('title', 'title', s.title),
        part('text', 'text', s.text),
        h('span', { class: 'mp__cards', 'data-part': 'count' }, Array.from({ length: n }, () => h('i'))),
        s.linkLabel ? h('span', { class: 'mp__link', 'data-part': 'linkLabel', text: `${cut(s.linkLabel, 24)} →` }) : null,
        s.link?.label ? h('span', { class: 'mp__link', 'data-part': 'link', text: `${cut(s.link.label, 24)} →` }) : null,
      ];
    }
  }
}

/**
 * @param {{ active: string | null, focus: string | null, onPick: (id: string) => void }} o
 */
export function miniPage(o) {
  const sections = store.get('home.sections') ?? [];
  return h(
    'div',
    { class: 'mp', 'aria-hidden': 'true' },
    h('div', { class: 'mp__chrome' }, h('i'), h('i'), h('i'), h('span', { text: 'Home page' })),
    h(
      'div',
      { class: 'mp__page' },
      sections.map((/** @type {any} */ s, /** @type {number} */ i) => {
        const hidden = s.visible === false;
        const el = h(
          'div',
          { class: ['mp__sec', `mp__sec--${s.id}`, hidden && 'is-hidden', o.active === s.id && 'is-active'], 'data-sec': s.id },
          h('span', { class: 'mp__tag', text: `${i + 1} · ${HOME_SECTION_NAMES[s.id] ?? s.id}${hidden ? ' (hidden)' : ''}` }),
          hidden ? null : h('span', { class: 'mp__body' }, body(s))
        );
        el.addEventListener('click', () => o.onPick(s.id));
        if (o.active === s.id && o.focus) el.querySelectorAll(`[data-part="${CSS.escape(o.focus)}"]`).forEach((p) => p.classList.add('is-focus'));
        return el;
      })
    )
  );
}
