// @ts-check
/*
 * TEMPORARY Home (A1): the wordmark, the script tagline, the palette, the type
 * samples and "New website coming soon". Replaced by the real Home in A3
 * (delete src/assets/css/pages/coming-soon.css and its @import then).
 */
import { html } from '../lib/html.mjs';
import { asset } from '../lib/url.mjs';
import { stripDraft, isPlaceholder, listJoin } from '../lib/format.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @type {import('../lib/types.mjs').PageMeta} */
export const meta = {
  title: 'Imara Springs Life Chapel · Fervent · Faithful · Fearless',
  fullTitle: true,
  chrome: false,
  description:
    'Imara Springs Life Chapel: one church family with many homes. Our new website is coming soon.',
};

/** Palette swatches: token, name, role. Values are read from tokens.css / theme.json at build time. */
const SWATCHES = [
  { token: 'deep', name: 'Deep blue', role: 'Headlines, dark bands', theme: true },
  { token: 'blue', name: 'Brand blue', role: 'Links, secondary buttons' },
  { token: 'blue-700', name: 'Blue 700', role: 'Gradients, hover on dark' },
  { token: 'accent', name: 'Accent green', role: 'Get Connected buttons', theme: true },
  { token: 'green-700', name: 'Green 700', role: 'Green text, eyebrows' },
  { token: 'sky', name: 'Sky', role: 'Decorative (Belong)', theme: true },
  { token: 'teal', name: 'Teal', role: 'Decorative (Grow)' },
  { token: 'ink', name: 'Ink', role: 'Body text' },
  { token: 'muted', name: 'Muted', role: 'Secondary text' },
  { token: 'mist', name: 'Mist', role: 'Alternate sections' },
  { token: 'leaf-50', name: 'Leaf 50', role: '"New here?" band' },
  { token: 'white', name: 'White', role: 'Page background' },
];

const PLACEHOLDERS = ['church-family', 'welcome', 'small-group'];

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { site, theme, data, tokens } = ctx;
  const copy = data.home.comingSoon;
  const branches = data.locations.branches.map((b) => b.name);
  const themeName = isPlaceholder(theme.name) ? 'name to be announced' : theme.name;

  return html`
    <section class="cs-hero" aria-labelledby="cs-title">
      <div class="container cs-hero__inner">
        <p class="cs-wordmark">
          <span class="cs-wordmark__mark" aria-hidden="true">${site.wordmark}</span>
          <span class="cs-wordmark__sub" aria-hidden="true">Life Chapel</span>
          <span class="sr-only">${site.name}</span>
        </p>
        <p class="script cs-tagline">
          <span aria-hidden="true">${site.tagline}</span>
          <span class="sr-only">${site.taglineWords.join(', ')}</span>
        </p>
        <h1 id="cs-title" class="cs-title">${copy.title}</h1>
        <p class="cs-lead">${stripDraft(copy.lead)}</p>
        <ul class="cs-branches" role="list" aria-label="Our branches">
          ${branches.map((name) => html`<li>${name}</li>`)}
        </ul>
      </div>
    </section>

    <section class="section" aria-labelledby="cs-colours">
      <div class="container stack stack--lg">
        <div class="split">
          <div class="stack">
            <p class="eyebrow">Theme of the year ${theme.year}</p>
            <h2 id="cs-colours">Our colours</h2>
          </div>
          <p class="muted">
            Taken from the logo: deep blue, a touch of green and plenty of white. Each year the
            theme (${themeName}) can refresh the deep blue, the accent green and the sky blue,
            and the whole site follows.
          </p>
        </div>
        <ul class="cs-swatches" role="list">
          ${SWATCHES.map(
            (s) => html`
              <li class="cs-swatch">
                <span class="cs-swatch__chip" style="--swatch: var(--${s.token})"></span>
                <span class="cs-swatch__name">${s.name}${s.theme ? html` <span class="cs-swatch__tag">theme</span>` : ''}</span>
                <code class="cs-swatch__value">${tokens[s.token] ?? ''}</code>
                <span class="cs-swatch__role">${s.role}</span>
              </li>`
          )}
        </ul>
      </div>
    </section>

    <section class="section section--mist" aria-labelledby="cs-type">
      <div class="container stack stack--lg">
        <div class="stack">
          <p class="eyebrow">Typography</p>
          <h2 id="cs-type">Clear, confident, welcoming</h2>
        </div>
        <dl class="cs-type">
          <div class="cs-type__row">
            <dt>Source Serif 4 · 800 · headlines</dt>
            <dd class="cs-type__display">${stripDraft(data.home.hero.title)}</dd>
          </div>
          <div class="cs-type__row">
            <dt>Source Serif 4 · 600 · sub-headings</dt>
            <dd class="cs-type__semibold">${data.locations.intro.title}</dd>
          </div>
          <div class="cs-type__row">
            <dt>Source Serif 4 · 500 italic · verses and quotes</dt>
            <dd class="cs-type__italic">Whoever you are and wherever you're coming from, there's a seat saved for you.</dd>
          </div>
          <div class="cs-type__row">
            <dt>Montserrat · 400 · body text</dt>
            <dd class="cs-type__body">
              We're one church family across ${listJoin(branches)}, with
              Kisima Christian School and Compassion Ministries alongside us.
            </dd>
          </div>
          <div class="cs-type__row">
            <dt>Montserrat · 700 · eyebrows and buttons</dt>
            <dd class="cs-type__ui">
              <span class="eyebrow">One church, many homes</span>
              <span class="cs-type__button">${site.cta.primary.label}</span>
            </dd>
          </div>
          <div class="cs-type__row">
            <dt>Pinyon Script · accents only</dt>
            <dd class="script cs-type__script">— Your Imara Springs family</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="section" aria-labelledby="cs-photos">
      <div class="container stack stack--lg">
        <div class="split">
          <div class="stack">
            <p class="eyebrow">Photography</p>
            <h2 id="cs-photos">Real faces, coming soon</h2>
          </div>
          <p class="muted">
            Until our own photos arrive, the site uses branded placeholders like these. We'll
            never use stock photos of other churches.
          </p>
        </div>
        <ul class="grid cs-placeholders" role="list">
          ${PLACEHOLDERS.map((id) => {
            const p = data.photos.placeholders.find((x) => x.id === id);
            if (!p) throw new Error(`Unknown placeholder "${id}"`);
            return html`
              <li>
                <img src="${asset(`images/placeholders/${p.id}.svg`)}" width="${p.width}" height="${p.height}"
                  alt="Placeholder image: ${p.label}" loading="lazy" decoding="async">
              </li>`;
          })}
        </ul>
      </div>
    </section>
  `;
}
