// @ts-check
/**
 * Theme of the year: this one works for real in the browser. Colour pickers drive a live
 * preview of Home (our own page in a frame, with the colours applied), and every text
 * colour pair is checked against WCAG AA (4.5:1) with the same maths and the same list as
 * the build (src/lib/color.mjs, copied to assets/js/studio/color.js). Unreadable pairs block saving.
 */
import * as store from '../store.js';
import { h, icon, button, clear, nextId, confirmDialog } from '../dom.js';
import { renderFields } from '../form.js';
import { contrast, CONTRAST_PAIRS, HEX } from '../color.js';

const KEYS = /** @type {const} */ ([
  ['accent', 'Accent (main buttons)', 'The bright colour of the year. Main buttons use it with dark text.'],
  ['deep', 'Deep (headlines, dark bands)', 'Headlines and the dark sections. Keep it dark.'],
  ['sky', 'Sky (decoration only)', 'Shapes and lines. Never used for text.'],
]);

/** @param {import('../app.js').Page} page */
export function render(page) {
  const theme = store.get('theme');
  const studio = store.get('studio');
  if (!studio.pastThemes.length) {
    // The theme as built is the first "past theme", so it can always be restored.
    studio.pastThemes.push({ year: theme.year, name: theme.name, tagline: theme.tagline, accent: theme.accent, deep: theme.deep, sky: theme.sky, heroImage: theme.heroImage });
  }
  const tokens = () => ({ ...store.tokens(), accent: theme.accent, deep: theme.deep, sky: theme.sky });
  const failing = () => CONTRAST_PAIRS.filter(([fg, bg]) => {
    const t = tokens();
    return !HEX.test(t[fg] ?? '') || !HEX.test(t[bg] ?? '') || contrast(t[fg], t[bg]) < 4.5;
  });
  page.beforeSave(() => (failing().length ? `${failing().length} colour pair${failing().length === 1 ? ' is' : 's are'} hard to read. Adjust the colours until every check is green.` : null));

  /* the frame: Home with the draft colours */
  const frame = /** @type {HTMLIFrameElement} */ (h('iframe', { class: 's-theme__frame', title: 'Preview of the home page with these colours', src: page.href('/'), loading: 'lazy', tabindex: '-1' }));
  const apply = () => {
    try {
      const root = frame.contentDocument?.documentElement;
      if (!root) return;
      for (const [k] of KEYS) root.style.setProperty(`--${k}`, theme[k]);
      // the cookie prompt would cover the preview; it isn't part of the theme
      const doc = /** @type {Document} */ (frame.contentDocument);
      if (!doc.getElementById('studio-preview-style')) {
        const style = doc.createElement('style');
        style.id = 'studio-preview-style';
        style.textContent = '[data-consent]{display:none!important}';
        doc.head.append(style);
      }
    } catch {
      /* a different origin: the preview stays as the website is */
    }
  };
  frame.addEventListener('load', apply);

  /* contrast table */
  const checks = h('ul', { class: 's-checks', role: 'list', 'data-guard': '' });
  const drawChecks = () => {
    clear(checks);
    const t = tokens();
    for (const [fg, bg, label] of CONTRAST_PAIRS) {
      const ok = HEX.test(t[fg] ?? '') && HEX.test(t[bg] ?? '');
      const ratio = ok ? contrast(t[fg], t[bg]) : 0;
      const pass = ratio >= 4.5;
      const sample = h('span', { class: 's-checks__sample', 'aria-hidden': 'true', text: 'Aa' });
      sample.style.color = t[fg];
      sample.style.background = t[bg];
      checks.append(h('li', { class: pass ? 'is-pass' : 'is-fail' }, sample, h('span', { class: 's-checks__label', text: label }), h('span', { class: 's-checks__ratio' }, icon(pass ? 'circle-check' : 'triangle-alert'), `${ratio.toFixed(1)} : 1 ${pass ? 'easy to read' : 'too faint (needs 4.5)'}`)));
    }
  };

  /* colour pickers */
  const pickers = KEYS.map(([k, label, help]) => {
    const id = nextId('col');
    const picker = h('input', { id, type: 'color', class: 's-color', value: theme[k] });
    const text = h('input', { class: 's-input s-input--hex', type: 'text', value: theme[k], 'aria-label': `${label}: colour code`, maxlength: 7, spellcheck: 'false' });
    const set = (/** @type {string} */ v) => {
      if (!HEX.test(v)) return;
      theme[k] = v.toUpperCase();
      picker.value = v.length === 4 ? `#${[...v.slice(1)].map((c) => c + c).join('')}` : v;
      text.value = theme[k];
      store.touch();
      apply();
      drawChecks();
    };
    picker.addEventListener('input', () => set(picker.value));
    text.addEventListener('change', () => set(text.value.trim()));
    return h('div', { class: 's-field s-field--color' }, h('label', { class: 's-field__label', for: id, text: label }), h('p', { class: 's-field__help', text: help }), h('div', { class: 's-inline' }, picker, text));
  });

  /* past themes */
  const past = h('ul', { class: 's-past', role: 'list' });
  const drawPast = () => {
    clear(past);
    studio.pastThemes.forEach((/** @type {any} */ t) =>
      past.append(
        h(
          'li',
          {},
          h('span', { class: 's-past__swatches', 'aria-hidden': 'true' }, ['accent', 'deep', 'sky'].map((k) => {
            const s = h('span');
            s.style.background = t[k];
            return s;
          })),
          h('span', { text: `${t.year} · ${t.name}` }),
          button('Use again', {
            small: true,
            on: async () => {
              if (!(await confirmDialog('Use this theme again?', `The colours, name and tagline go back to ${t.year}. Save draft to keep it.`, 'Use it'))) return;
              Object.assign(theme, { year: t.year, name: t.name, tagline: t.tagline, accent: t.accent, deep: t.deep, sky: t.sky, heroImage: t.heroImage });
              store.touch();
              location.reload();
            },
          })
        )
      )
    );
  };
  const keep = button('Keep this theme in the list', {
    small: true,
    iconName: 'plus',
    on: () => {
      studio.pastThemes.unshift({ year: theme.year, name: theme.name, tagline: theme.tagline, accent: theme.accent, deep: theme.deep, sky: theme.sky, heroImage: theme.heroImage });
      store.touch();
      drawPast();
      page.ctx.announce('Kept. Save draft to remember it.');
    },
  });

  drawChecks();
  drawPast();
  page.root.append(
    h(
      'div',
      { class: 's-theme' },
      h(
        'div',
        { class: 's-theme__controls' },
        h(
          'section',
          { class: 's-card' },
          h('h2', { class: 's-h2', text: 'This year’s theme' }),
          renderFields(
            [
              { key: 'year', label: 'Year', type: 'number', min: 2024, max: 2100 },
              { key: 'name', label: 'Theme name', type: 'text', max: 60 },
              { key: 'tagline', label: 'Tagline', type: 'text', max: 60 },
              { key: 'heroImage', label: 'Theme picture', type: 'media', ratio: '16:9', photoOnly: true },
            ],
            theme,
            { ...page.ctx, path: 'theme' }
          )
        ),
        h('section', { class: 's-card' }, h('h2', { class: 's-h2', text: 'Colours' }), pickers),
        h(
          'section',
          { class: 's-card' },
          h('h2', { class: 's-h2', text: 'Switch on a date' }),
          h('p', { class: 's-card__intro', text: 'Get next year’s theme ready now; the website changes by itself on the day (in the finished Studio).' }),
          renderFields([{ key: 'themeSchedule.date', label: 'Switch on', type: 'date' }, { key: 'themeSchedule.name', label: 'Next theme name', type: 'text', max: 60 }], studio, { ...page.ctx, path: 'studio' })
        ),
        h('section', { class: 's-card' }, h('h2', { class: 's-h2', text: 'Past themes' }), past, keep)
      ),
      h(
        'div',
        { class: 's-theme__preview' },
        h('section', { class: 's-card' }, h('h2', { class: 's-h2', text: 'Live preview' }), h('p', { class: 's-card__intro', text: 'The real home page, with your colours. Scroll inside it.' }), h('div', { class: 's-theme__framewrap' }, frame)),
        h('section', { class: 's-card' }, h('h2', { class: 's-h2', text: 'Is it easy to read?' }), checks)
      )
    )
  );
}
