// @ts-check
/*
 * /styleguide/: every component, the motion lab and the pillars circle in both sizes.
 * noindex and excluded from the sitemap. Sample content is clearly labelled; no facts invented.
 */
import { html } from '../lib/html.mjs';
import { sectionById } from '../lib/data.mjs';
import { contrast, CONTRAST_PAIRS } from '../lib/color.mjs';
import { stripDraft, isKnown } from '../lib/format.mjs';
import { icon } from '../partials/icon.mjs';
import { button, arrowLink, eyebrow } from '../partials/button.mjs';
import { hero } from '../partials/hero.mjs';
import { split } from '../partials/split.mjs';
import { ctaBand } from '../partials/cta-band.mjs';
import {
  announcementCard,
  ministryCard,
  locationCard,
  familyCard,
  personCard,
  resourceCard,
  storyCard,
} from '../partials/cards.mjs';
import { chips, tabs, faq, breadcrumbs } from '../partials/ui.mjs';
import { newsletterForm, field } from '../partials/forms.mjs';
import { videoFacade } from '../partials/video-facade.mjs';
import { mapFacade } from '../partials/map-facade.mjs';
import { carousel } from '../partials/carousel.mjs';
import { pillarCircle } from '../partials/pillar-circle.mjs';
import { scriptLine } from '../partials/script-line.mjs';
import { readOut } from '../partials/word-reveal.mjs';
import { img } from '../partials/figure.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @type {import('../lib/types.mjs').PageMeta} */
export const meta = {
  title: 'Styleguide',
  description: 'The Imara Springs design system: colours, type, components, our own motion library and the pillars circle.',
  noindex: true,
  modules: ['read-out', 'write-on', 'carousel', 'pillar-circle', 'tabs', 'chips', 'facade', 'forms', 'styleguide'],
};

const SECTIONS = [
  ['sg-colour', 'Colour'],
  ['sg-type', 'Type'],
  ['sg-buttons', 'Buttons'],
  ['sg-header', 'Header & menus'],
  ['sg-hero', 'Hero & ways in'],
  ['sg-sections', 'Sections'],
  ['sg-cards', 'Cards'],
  ['sg-filters', 'Chips, tabs & FAQ'],
  ['sg-carousels', 'Carousels'],
  ['sg-facades', 'Facades'],
  ['sg-forms', 'Forms'],
  ['sg-motion', 'Motion lab'],
  ['sg-pillars', 'Pillars circle'],
];

const SWATCHES = ['deep', 'blue', 'blue-700', 'accent', 'green-700', 'sky', 'teal', 'ink', 'muted', 'mist', 'leaf-50', 'line', 'on-deep', 'on-deep-accent', 'white'];
const THEMED = new Set(['accent', 'deep', 'sky']);

/** @param {string} id @param {string} title @param {unknown} body @param {{ tone?: 'mist' | 'white', lead?: string, clip?: boolean }} [opts] */
function section(id, title, body, { tone = 'white', lead, clip = false } = {}) {
  return html`<section class="section sg-section${tone === 'mist' ? ' section--mist' : ''}${clip ? ' section--clip' : ''}" id="${id}" aria-labelledby="${id}-title">
    <div class="container">
      <div class="section-head">
        ${eyebrow('Styleguide')}
        <h2 id="${id}-title">${title}</h2>
        ${lead ? html`<p>${lead}</p>` : ''}
      </div>
      ${body}
    </div>
  </section>`;
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { data, tokens, site, theme } = ctx;
  const branches = data.locations.branches;
  const pillars = data.pillars.pillars;
  const ann = data.announcements.announcements;
  const homeHero = sectionById(data.home, 'hero');
  const homeWays = sectionById(data.home, 'ways-in');
  const homePill = sectionById(data.home, 'pillars');
  const homeMissed = sectionById(data.home, 'missed-sunday');
  const homeCta = sectionById(data.home, 'cta');

  return html`
  <div class="sg-intro">
    <div class="container stack stack--lg">
      ${breadcrumbs([{ label: 'Home', href: '/' }, { label: 'Styleguide' }])}
      <div class="sg-intro__head">
        <div class="stack">
          ${eyebrow(`Design system · theme of the year ${theme.year}`)}
          <h1>Styleguide</h1>
          <p class="sg-lead">Everything the Imara Springs site is built from: colours, type, components, our own motion library and the pillars circle. No libraries: every animation here is ours.</p>
        </div>
        <button type="button" class="sg-toggle" data-motion-toggle aria-pressed="false">
          <span class="sg-toggle__track" aria-hidden="true"><span class="sg-toggle__thumb"></span></span>
          <span>Reduce motion</span>
        </button>
      </div>
      <nav class="sg-toc" aria-label="Styleguide sections">
        <ul role="list">${SECTIONS.map(([id, label]) => html`<li><a href="#${id}">${label}</a></li>`)}</ul>
      </nav>
    </div>
  </div>

  ${section(
    'sg-colour',
    'Colour',
    html`
      <ul class="sg-swatches" role="list">
        ${SWATCHES.map(
          (t) => html`<li class="sg-swatch">
            <span class="sg-swatch__chip" style="--swatch: var(--${t})"></span>
            <code>--${t}</code>
            <span class="sg-swatch__hex">${tokens[t]}${THEMED.has(t) ? html` <span class="chip chip--sample">theme</span>` : ''}</span>
          </li>`
        )}
      </ul>
      <h3 class="sg-sub">Text contrast (with the theme of the year applied)</h3>
      <div class="sg-table-wrap">
        <table class="sg-table">
          <caption class="sr-only">Contrast ratios of every text colour pair. WCAG AA needs 4.5:1.</caption>
          <thead><tr><th scope="col">Sample</th><th scope="col">Pair</th><th scope="col">Ratio</th><th scope="col">AA</th></tr></thead>
          <tbody>
            ${CONTRAST_PAIRS.map(([fg, bg, label]) => {
              const ratio = contrast(tokens[fg], tokens[bg]);
              return html`<tr>
                <td><span class="sg-pair" style="color: var(--${fg}); background: var(--${bg})">Aa</span></td>
                <td>${label}<br><code>--${fg}</code> on <code>--${bg}</code></td>
                <td><strong>${ratio.toFixed(2)}:1</strong></td>
                <td>${ratio >= 4.5 ? html`<span class="chip chip--role">${icon('check')} Pass</span>` : html`<span class="chip">Fail</span>`}</td>
              </tr>`;
            })}
          </tbody>
        </table>
      </div>`,
    { lead: 'Deep blue, a touch of green and plenty of white, from the logo. The theme of the year (theme.json) sets --accent, --deep and --sky; every pair below is re-checked on each build.' }
  )}

  ${section(
    'sg-type',
    'Type',
    html`
      <dl class="sg-type">
        <div><dt>Hero · Montserrat 800 · clamp(2.3rem, 5vw, 4.1rem)</dt><dd class="sg-type__hero">${stripDraft(homeHero.title)}</dd></div>
        <div><dt>H2 · Montserrat 800</dt><dd class="sg-type__h2">${data.locations.intro.title}</dd></div>
        <div><dt>H3 · Montserrat 800 · 1.375rem</dt><dd class="sg-type__h3">${data.pillars.intro.title}</dd></div>
        <div><dt>Quote · Montserrat 500</dt><dd class="sg-type__quote">Whoever you are and wherever you're coming from, there's a seat saved for you.</dd></div>
        <div><dt>Body · Montserrat 400 · 1.0625rem / 1.7</dt><dd>${site.description}</dd></div>
        <div><dt>Small · Montserrat 500 · .9375rem</dt><dd class="sg-type__small">Service times, venues and other details appear in this size.</dd></div>
        <div><dt>Eyebrow · Montserrat 700 · .75rem · .16em</dt><dd><span class="eyebrow">One church, many homes</span></dd></div>
        <div><dt>Covered By Your Grace · accents only · 26px (minimum)</dt><dd class="script sg-script-26">${site.tagline}</dd></div>
        <div><dt>Covered By Your Grace · 32px</dt><dd class="script sg-script-32">— Your Imara Springs family</dd></div>
        <div><dt>Covered By Your Grace · 40px</dt><dd class="script sg-script-40">welcome home</dd></div>
        <div><dt>Covered By Your Grace · 56px</dt><dd class="script sg-script-56">${stripDraft(pillars[0].tagline)}</dd></div>
      </dl>`,
    { tone: 'mist', lead: "Montserrat, the logo's typeface: ExtraBold for headlines, Light for quiet labels, regular for everything you read and tap. Covered By Your Grace (the logo's hand lettering) for small handwritten accents." }
  )}

  ${section(
    'sg-buttons',
    'Buttons',
    html`
      <div class="sg-row">
        ${button({ label: 'Get Connected', href: '/im-new/' })}
        ${button({ label: 'Find a location', href: '/locations/', variant: 'secondary' })}
        ${button({ label: 'Give', href: '/give/', variant: 'outline', iconName: 'heart' })}
        ${button({ label: 'Ghost', variant: 'ghost' })}
        ${button({ label: 'Small', variant: 'primary', size: 'sm' })}
        ${button({ label: 'Disabled', variant: 'secondary', extra: { disabled: true } })}
      </div>
      <div class="sg-row sg-row--dark">
        ${button({ label: 'Get Connected', href: '/im-new/' })}
        ${button({ label: 'On dark', variant: 'on-dark' })}
        ${button({ label: 'Find a location', href: '/locations/', variant: 'outline-on-dark' })}
        ${button({ label: 'Kisima Christian School', href: 'https://www.kisimalife.co.ke/', variant: 'outline-on-dark', external: true })}
      </div>
      <div class="sg-row">
        ${arrowLink({ label: 'Full calendar', href: '/events/' })}
        ${arrowLink({ label: 'Visit the Kisima website', href: 'https://www.kisimalife.co.ke/', external: true })}
      </div>`,
    { lead: 'Generous pills with soft shadows. Get Connected is always the strongest button: accent green with deep text. Hover lifts 2px; press settles to 98%.' }
  )}

  ${section(
    'sg-header',
    'Header & menus',
    html`<div class="sg-note">
      ${icon('info')}
      <p>The real header sits at the top of this page. On a wide screen, hover or use the arrow buttons beside <strong>Locations</strong>, <strong>Our Pillars</strong> and <strong>About</strong> to open the mega-menus (Esc closes them). Below 1140px the <strong>Menu</strong> button opens the full-screen menu, with Get Connected pinned to the bottom. Without JavaScript, Menu jumps to the footer navigation.</p>
    </div>`,
    { tone: 'mist' }
  )}

  <section class="sg-section" id="sg-hero" aria-labelledby="sg-hero-title">
    <div class="container section-head sg-hero-head">
      ${eyebrow('Styleguide')}
      <h2 id="sg-hero-title">Hero & ways in</h2>
      <p>A deep-blue gradient over the photo, the headline reading out word by word, the tagline writing itself on, and the four ways in overlapping the bottom edge.</p>
    </div>
    ${hero(ctx, {
      eyebrow: homeHero.eyebrow,
      title: homeHero.title,
      script: site.tagline,
      buttons: homeHero.buttons,
      image: 'hero',
      waysIn: homeWays.items,
      headingTag: 'h2',
      id: 'sg-hero-demo',
    })}
  </section>

  <div id="sg-sections" class="sg-anchor">
    ${split({
      id: 'sg-split',
      eyebrow: 'Split section',
      title: homePill.title,
      body: stripDraft(data.pillars.intro.lead),
      action: { label: homePill.button.label, href: '/pillars/' },
      tone: 'white',
    })}
    ${split({
      id: 'sg-split-deep',
      eyebrow: 'Split section · deep',
      title: homeMissed.title,
      body: homeMissed.text,
      action: { label: 'Watch sermons', href: '/sermons/' },
      tone: 'deep',
      reverse: true,
    })}
    <div class="container sg-note sg-note--inline">${icon('info')}<p>The <strong>"New here?" band</strong> appears just above the footer on every page except I'm New.</p></div>
    ${ctaBand({ title: homeCta.title, label: homeCta.button.label, href: homeCta.button.href, script: 'welcome home', id: 'sg-cta-title' })}
  </div>

  ${section(
    'sg-cards',
    'Cards',
    html`
      <h3 class="sg-sub">Announcements <span class="chip chip--sample">sample data</span></h3>
      <div class="sg-grid sg-grid--ann">
        ${ann.map((a) => announcementCard(ctx, a, { headingTag: 'h4' }))}
      </div>

      <h3 class="sg-sub">Locations & family</h3>
      <div class="sg-grid">
        ${branches.map((b) => locationCard(ctx, b, { headingTag: 'h4' }))}
      </div>
      <div class="sg-grid sg-grid--2">
        ${data.locations.family.map((f) => familyCard(f, { headingTag: 'h4' }))}
      </div>

      <h3 class="sg-sub">Ministries <span class="chip chip--sample">suggested list, details to confirm</span></h3>
      <div class="sg-grid">
        ${data.ministries.suggestedList.slice(0, 3).map((name) => ministryCard(ctx, { name, summary: 'Details coming soon.' }, { headingTag: 'h4' }))}
      </div>

      <h3 class="sg-sub">People</h3>
      <div class="sg-grid sg-grid--people">
        ${data.people.leadPastors.map((p) => personCard(ctx, p, { headingTag: 'h4' }))}
        ${personCard(ctx, { id: 'sample', name: 'Pastor name', role: 'Location Pastor', spouse: 'Spouse name', approved: false, executive: true }, { headingTag: 'h4' })}
      </div>

      <h3 class="sg-sub">Resources & stories</h3>
      <div class="sg-grid sg-grid--2">
        ${data.resources.resources.slice(0, 2).map((r) => resourceCard(r, { headingTag: 'h4' }))}
      </div>
      <div class="sg-grid">
        ${storyCard(ctx, { title: 'Sample story', summary: 'Stories of changed lives will appear here once people share them with us (with their consent).', tag: 'Testimony' }, { headingTag: 'h4' })}
      </div>`,
    { tone: 'mist', lead: 'Announcement (featured is deep), location, the Kisima and Compassion stand-out cards that link out, ministry, person (with role tag and spouse), resource and story.' }
  )}

  ${section(
    'sg-filters',
    'Chips, tabs & FAQ',
    html`
      <h3 class="sg-sub">Branch chips</h3>
      ${chips({
        label: 'Choose a branch',
        key: 'branch',
        target: '#sg-sunday',
        items: branches.map((b) => ({ value: b.slug, label: b.name })),
      })}
      <ul class="sg-sunday" id="sg-sunday" role="list">
        ${branches.map((b) => {
          const s = b.services.find((x) => isKnown(x.time));
          return html`<li data-filter-item data-branch="${b.slug}">
            <strong>${b.name}</strong>
            <span>${icon('clock')} ${s ? `${s.day} · ${s.time}` : 'Service times coming soon'}</span>
            <span>${icon('map-pin')} ${isKnown(b.venue.name) ? b.venue.name : 'Venue coming soon'}</span>
            ${arrowLink({ label: 'Directions & details', href: `/locations/${b.slug}/` })}
          </li>`;
        })}
      </ul>

      <h3 class="sg-sub">Tabs</h3>
      ${tabs({
        id: 'sg-tabs',
        label: 'About us',
        headingTag: 'h3',
        tabs: [
          { id: 'history', label: 'History', content: html`<p class="muted">Our story will be told here once the church shares its history.</p>` },
          { id: 'vision', label: 'Vision & Mission', content: html`<p class="muted">The vision and mission statements will appear here, word for word.</p>` },
          { id: 'faith', label: 'Statement of Faith', content: html`<p class="muted">A summary of what we believe, with a link to the full document.</p>` },
        ],
      })}

      <h3 class="sg-sub">FAQ</h3>
      ${faq({ items: data.give.faq.map((q) => ({ question: q.question, answer: isKnown(q.answer) ? q.answer : 'Answer coming soon.' })) })}

      <h3 class="sg-sub">Breadcrumbs</h3>
      ${breadcrumbs([{ label: 'Home', href: '/' }, { label: 'Locations', href: '/locations/' }, { label: branches[1].name }], { label: 'Breadcrumb example' })}`
  )}

  ${section(
    'sg-carousels',
    'Carousels',
    html`
      <h3 class="sg-sub">Slide mode · three per view</h3>
      ${carousel({
        id: 'sg-carousel-slide',
        label: 'Our locations',
        perView: 3,
        slides: [...branches.map((b) => locationCard(ctx, b, { headingTag: 'h4' })), ...data.locations.family.map((f) => familyCard(f, { headingTag: 'h4' }))],
      })}
      <h3 class="sg-sub">Fade mode · different layouts per slide</h3>
      ${carousel({
        id: 'sg-carousel-fade',
        label: 'Your first Sunday',
        mode: 'fade',
        slides: [
          html`<div class="sg-slide sg-slide--overlay">${img(ctx, 'welcome', { decorative: true })}<div><p class="eyebrow eyebrow--on-dark">1 · Arrive</p><p class="sg-slide__title">We'll be looking out for you.</p></div></div>`,
          html`<div class="sg-slide sg-slide--split"><div><p class="eyebrow">2 · Worship</p><p class="sg-slide__title">Come as you are.</p></div>${img(ctx, 'hero', { decorative: true })}</div>`,
          html`<div class="sg-slide sg-slide--split sg-slide--reverse">${img(ctx, 'kids', { decorative: true })}<div><p class="eyebrow">3 · Kids</p><p class="sg-slide__title">Your kids will love it too.</p></div></div>`,
          html`<div class="sg-slide sg-slide--deep"><p class="eyebrow eyebrow--on-dark">4 · Get connected</p><p class="sg-slide__title">Let's stay in touch.</p><p>Someone from the Dream Team will reach out to get to know you.</p></div>`,
        ],
      })}`,
    { tone: 'mist', lead: 'Our own: scroll-snap or crossfade, prev/next, dots that widen, a counter, arrow keys and swipe. No autoplay. Without JavaScript it is a simple sideways-scrolling row.' }
  )}

  ${section(
    'sg-facades',
    'Facades',
    html`<div class="sg-grid sg-grid--2">
      ${videoFacade(ctx, { title: 'Sunday message (demo)', demo: true })}
      ${mapFacade({ label: 'Branch venue (demo)', demo: true })}
      ${videoFacade(ctx, { title: `${branches[0].name} messages`, videoId: branches[0].youtube.latest[0]?.id, channelUrl: branches[0].youtube.channelUrl })}
      ${mapFacade({ label: `${branches[0].name} venue`, query: branches[0].venue.mapQuery, directionsUrl: branches[0].venue.directionsUrl })}
    </div>`,
    { lead: 'Nothing loads from YouTube or Google until a visitor presses the button, so there are no third-party cookies before then. The second row shows the "coming soon" state used while links are being confirmed.' }
  )}

  ${section(
    'sg-forms',
    'Forms',
    html`<div class="stack stack--lg">
      ${newsletterForm({ id: 'sg-newsletter', headingTag: 'h3' })}
      <div class="sg-fields">
        ${field({ id: 'sg-field-name', name: 'demo-name', label: 'Your name', autocomplete: 'name' })}
        ${field({ id: 'sg-field-msg', name: 'demo-message', label: 'Message', hint: 'A field with a hint, multiline.', multiline: true })}
      </div>
    </div>`,
    { tone: 'mist', lead: 'Accessible labels, hints and error messages. Part A forms are not connected: submitting shows a friendly "coming soon" note and nothing is sent or saved.' }
  )}

  ${section(
    'sg-motion',
    'Motion lab',
    html`<div class="sg-lab">
      <div class="sg-lab__item sg-lab__item--wide">
        <div class="sg-lab__head"><h3>Read-out</h3><button type="button" class="btn btn--ghost btn--sm" data-replay="read-out" data-target="#sg-ro">${icon('rotate-ccw')}Replay</button></div>
        <div id="sg-ro" class="stack">
          ${readOut('p', stripDraft(homeHero.title), { className: 'sg-ro-headline' })}
          ${readOut('p', "Whoever you are and wherever you're coming from, there's a seat saved for you. We're one church family across many homes, and we'd love to get to know you.", { mode: 'line', className: 'sg-ro-verse' })}
        </div>
      </div>
      <div class="sg-lab__item sg-lab__item--wide">
        <div class="sg-lab__head"><h3>Write-on</h3><button type="button" class="btn btn--ghost btn--sm" data-replay="write-on" data-target="#sg-wo">${icon('rotate-ccw')}Replay</button></div>
        <div id="sg-wo" class="sg-wo">
          ${scriptLine(site.tagline, { className: 'sg-wo-1', flourish: true })}
          ${scriptLine('— Your Imara Springs family', { className: 'sg-wo-2', delay: 300 })}
          ${scriptLine('welcome home', { className: 'sg-wo-3', flourish: true, delay: 600 })}
        </div>
      </div>
      <div class="sg-lab__item">
        <div class="sg-lab__head"><h3>Reveal</h3><button type="button" class="btn btn--ghost btn--sm" data-replay="reveal" data-target="#sg-reveal">${icon('rotate-ccw')}Replay</button></div>
        <ul id="sg-reveal" class="sg-boxes" role="list" data-reveal-stagger>
          ${pillars.map((p) => html`<li style="--dot: var(--${p.color})">${p.name}</li>`)}
        </ul>
      </div>
      <div class="sg-lab__item">
        <div class="sg-lab__head"><h3>Crossfade</h3><button type="button" class="btn btn--ghost btn--sm" data-crossfade-next data-target="#sg-xf">${icon('chevron-right')}Next</button></div>
        <div id="sg-xf" class="sg-xf">
          <div class="sg-xf__layer is-front">${img(ctx, 'pillar-connect', { decorative: true })}</div>
          <div class="sg-xf__layer">${img(ctx, 'pillar-grow', { decorative: true })}</div>
        </div>
      </div>
    </div>`,
    { lead: 'Slow, eased and graceful: --ease-out for entrances, --ease-in-out for crossfades and the pillars, 600ms reveals, 1.2s dissolves, 1.8–2.6s handwriting. Use the Reduce motion switch at the top to see the calm version.' }
  )}

  ${section(
    'sg-pillars',
    'Pillars circle',
    html`<div class="sg-pillars">
      <div class="sg-pillars__item">
        <h3 class="sg-sub">Home · 520px</h3>
        ${pillarCircle(ctx, { variant: 'home', id: 'sg-pc-home' })}
      </div>
      <div class="sg-pillars__item">
        <h3 class="sg-sub">Page · 600px · emits pillarchange</h3>
        ${pillarCircle(ctx, { variant: 'page', id: 'sg-pc-page', deco: false })}
        <p class="sg-event" aria-live="off">Last <code>pillarchange</code>: <span data-pillarchange-log>none yet</span></p>
      </div>
    </div>`,
    { tone: 'mist', clip: true, lead: 'Changes every 8 seconds with a progress arc on the active dot; pauses on hover, focus, a hidden tab or off-screen; stops when you pick a pillar; Pause/Play below. Arrow keys move between the dots.' }
  )}
  `;
}
