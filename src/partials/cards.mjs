// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url, asset } from '../lib/url.mjs';
import { formatDate, formatTime, isoDate, isKnown, stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { img } from './figure.mjs';
import { logo } from './logo.mjs';
import { videoFacade } from './video-facade.mjs';
import { videoThumb } from './media.mjs';
import { articleHref } from '../lib/data.mjs';
import { youtubeId } from '../lib/youtube.mjs';
import { arrowLink } from './button.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').Announcement} Announcement */
/** @typedef {import('../lib/types.mjs').Branch} Branch */
/** @typedef {import('../lib/types.mjs').FamilyEntry} FamilyEntry */
/** @typedef {import('../lib/types.mjs').Person} Person */
/** @typedef {import('../lib/types.mjs').Resource} Resource */

/** Heading level for card titles, so cards fit any page outline. @typedef {'h2' | 'h3' | 'h4'} HeadingTag */

/** @param {HeadingTag} tag @param {string} cls @param {unknown} content */
function heading(tag, cls, content) {
  if (tag === 'h2') return html`<h2 class="${cls}">${content}</h2>`;
  if (tag === 'h4') return html`<h4 class="${cls}">${content}</h4>`;
  return html`<h3 class="${cls}">${content}</h3>`;
}

/** @param {BuildContext} ctx @param {string} slug */
function branchName(ctx, slug) {
  if (slug === 'all') return 'All locations';
  return ctx.data.locations.branches.find((b) => b.slug === slug)?.name ?? slug;
}

/**
 * Announcement card: media on top (a photo, or a YouTube video's thumbnail with a play
 * badge), chips, title, summary, date. The WHOLE CARD opens a modal (no new page):
 * a large photo, or a click-to-load player for a video, then the chips, title, date,
 * place, the full text (announcements.json "body": paragraphs), and the link if any.
 * Without JS the full text shows on the card instead ("dialog" module).
 * Featured: deep, and media beside the text when the card itself is wide.
 * @param {BuildContext} ctx
 * @param {Announcement & { media?: string | null, body?: { type: string, text?: string }[] }} a
 * @param {{ headingTag?: HeadingTag }} [opts]
 */
export function announcementCard(ctx, a, { headingTag = 'h3' } = {}) {
  const id = `ann-${a.id}`;
  const vid = a.media ? youtubeId(a.media) : null;
  const still = vid ? videoThumb(vid) ?? 'sermon' : a.media;
  const paragraphs = (a.body ?? []).filter((b) => b.type === 'p' && b.text).map((b) => stripDraft(b.text ?? ''));
  const date = html`<time datetime="${isoDate(a.date)}">${formatDate(a.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</time>`;
  const chips = html`${a.featured ? html`<span class="chip chip--accent">Featured</span>` : ''}
    <span class="chip">${branchName(ctx, a.branch)}</span>
    ${a.sample ? html`<span class="chip chip--sample">Sample</span>` : ''}`;

  return html`<article${attrs({ class: ['card', 'card--announcement', still && 'card--with-media', a.featured && 'card--featured'], 'data-branch': a.branch, 'data-dialog-trigger': '' })}>
    ${still
      ? html`<div class="card__media">${img(ctx, still, { decorative: true, sizes: '(min-width: 1040px) 400px, (min-width: 760px) 50vw, 100vw' })}${
          vid ? html`<span class="card__play" aria-hidden="true">${icon('play')}</span>` : ''
        }</div>`
      : ''}
    <div class="card__body">
      <div class="card__chips">${chips}</div>
      ${heading(headingTag, 'card__title', html`<button type="button" class="card__open" data-dialog-open="${id}" aria-haspopup="dialog">${a.title}</button>`)}
      <p class="card__text">${a.summary}</p>
      <p class="card__meta">${icon('calendar')}<time datetime="${isoDate(a.date)}">${formatDate(a.date)}</time></p>
      <span class="card__more" aria-hidden="true">Read more ${icon('arrow-right')}</span>
      ${paragraphs.length ? html`<div class="card__full" data-dialog-fallback="${id}">${paragraphs.map((t) => html`<p>${t}</p>`)}</div>` : ''}
    </div>
    <dialog class="modal modal--announcement" id="${id}" aria-labelledby="${id}-title">
      <div class="ann-modal">
        <button type="button" class="modal__close ann-modal__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
        ${vid
          ? html`<div class="ann-modal__media ann-modal__media--video">${videoFacade(ctx, { videoId: vid, title: a.title })}</div>`
          : still
            ? html`<div class="ann-modal__media">${img(ctx, /** @type {string} */ (still), { decorative: true, sizes: '(min-width: 760px) 720px, 100vw' })}</div>`
            : ''}
        <div class="ann-modal__body">
          <p class="card__chips">${chips}</p>
          <h2 class="modal__title ann-modal__title" id="${id}-title">${a.title}</h2>
          <p class="ann-modal__meta">${icon('calendar')}${date}<span aria-hidden="true">·</span>${icon('map-pin')}${branchName(ctx, a.branch)}</p>
          <p class="ann-modal__lead">${a.summary}</p>
          ${paragraphs.map((t) => html`<p>${t}</p>`)}
          ${a.link ? html`<p>${arrowLink({ label: 'Find out more', href: a.link })}</p>` : ''}
        </div>
      </div>
    </dialog>
  </article>`;
}

/**
 * Ministry card (image on top).
 * @param {BuildContext} ctx
 * @param {{ name: string, summary: string, forWho?: string, meets?: string, image?: string, href?: string, note?: string }} m
 *   note: a small tag, e.g. "To be confirmed"
 * @param {{ headingTag?: HeadingTag }} [opts]
 */
export function ministryCard(ctx, m, { headingTag = 'h3' } = {}) {
  const title = m.href ? html`<a class="card__link" href="${url(m.href)}">${m.name}</a>` : m.name;
  return html`<article class="card card--media card--ministry">
    <div class="card__media">${img(ctx, m.image ?? 'ministry', { decorative: true })}</div>
    <div class="card__body">
      ${m.note ? html`<p class="card__chips"><span class="chip chip--sample">${m.note}</span></p>` : ''}
      ${heading(headingTag, 'card__title', title)}
      <p class="card__text">${stripDraft(m.summary)}</p>
      ${isKnown(m.forWho) || isKnown(m.meets)
        ? html`<dl class="card__facts">
            ${isKnown(m.forWho) ? html`<div><dt>${icon('users')}<span class="sr-only">For</span></dt><dd>${m.forWho}</dd></div>` : ''}
            ${isKnown(m.meets) ? html`<div><dt>${icon('clock')}<span class="sr-only">Meets</span></dt><dd>${m.meets}</dd></div>` : ''}
          </dl>`
        : ''}
    </div>
  </article>`;
}

/**
 * Location card (white, border).
 * @param {BuildContext} ctx
 * @param {Branch} b
 * @param {{ headingTag?: HeadingTag, image?: boolean, more?: string, href?: string, badge?: string }} [opts]
 *   more: the "→" line (default "Directions & details"); href: where the card goes
 *   (default the branch page); badge: an icon over the photo (e.g. "play" on /sermons/)
 */
export function locationCard(ctx, b, { headingTag = 'h3', image = true, more = 'Directions & details', href, badge } = {}) {
  const service = b.services.find((s) => isKnown(s.time));
  return html`<article class="card card--location">
    ${image
      ? html`<div class="card__media">${img(ctx, b.image, { decorative: true })}${
          badge ? html`<span class="card__badge" aria-hidden="true">${icon(badge)}</span>` : ''
        }</div>`
      : ''}
    <div class="card__body">
      ${heading(headingTag, 'card__title', html`<a class="card__link" href="${url(href ?? `/locations/${b.slug}/`)}">${b.name}</a>`)}
      ${isKnown(b.area) ? html`<p class="card__meta">${icon('map-pin')}${b.area}</p>` : ''}
      <p class="card__meta">${icon('clock')}${service ? `${service.day} · ${service.time}` : 'Service times coming soon'}</p>
      <p class="card__more" aria-hidden="true">${more} ${icon('arrow-right')}</p>
    </div>
  </article>`;
}

/**
 * Kisima / Compassion stand-out card (green / blue gradient) linking out ↗.
 * @param {FamilyEntry} f
 * @param {{ headingTag?: HeadingTag }} [opts]
 */
export function familyCard(f, { headingTag = 'h3' } = {}) {
  const live = isKnown(f.url);
  const title = live
    ? html`<a class="card__link" href="${f.url}" target="_blank" rel="noopener">${f.name}<span class="sr-only"> (opens in a new tab)</span></a>`
    : f.name;
  return html`<article class="card card--family card--family-${f.style}">
    <span class="card--family__orbit" aria-hidden="true"></span>
    <p class="eyebrow eyebrow--on-dark">Part of our family</p>
    ${heading(headingTag, 'card__title', title)}
    ${isKnown(f.blurb) ? html`<p class="card__text">${f.blurb}</p>` : ''}
    <p class="card__more" aria-hidden="true">${live ? html`Visit website ${icon('arrow-up-right')}` : 'Website coming soon'}</p>
  </article>`;
}

/**
 * Person card: circle photo, name, role tag, spouse. Only approved people show a
 * real photo and bio (PRIVACY.md §4); otherwise the branded placeholder.
 * @param {BuildContext} ctx
 * @param {Person} p
 * @param {{ headingTag?: HeadingTag, showBio?: boolean }} [opts]
 */
export function personCard(ctx, p, { headingTag = 'h3', showBio = false } = {}) {
  const photo = p.approved && p.photo ? p.photo : 'person';
  return html`<article class="card card--person">
    <div class="card--person__photo">${img(ctx, photo, { alt: p.approved && p.photo ? `${p.name}` : '', decorative: !(p.approved && p.photo) })}</div>
    ${p.executive || isKnown(p.role) ? html`<p class="chip chip--role">${p.executive ? 'Executive Pastor' : p.role}</p>` : ''}
    ${heading(headingTag, 'card__title', p.name)}
    ${isKnown(p.spouse) ? html`<p class="card__meta">with ${p.spouse}</p>` : ''}
    ${showBio && p.approved && isKnown(p.bio) ? html`<p class="card__text">${p.bio}</p>` : ''}
  </article>`;
}

/**
 * Resource card (policy PDF).
 * @param {Resource} r
 * @param {{ headingTag?: HeadingTag }} [opts]
 */
export function resourceCard(r, { headingTag = 'h3' } = {}) {
  return html`<article class="card card--resource">
    <span class="card--resource__icon" aria-hidden="true">${icon('file-text')}</span>
    <div>
      <p class="card__type">${r.type}</p>
      ${heading(headingTag, 'card__title', r.title)}
      ${r.file
        ? html`<a class="arrow-link" href="${asset(r.file)}">View ${r.type}${icon('download')}<span class="sr-only">: ${r.title}</span></a>`
        : html`<p class="card__meta">Document coming soon</p>`}
    </div>
  </article>`;
}

/**
 * Story card.
 * @param {BuildContext} ctx
 * @param {{ title: string, summary: string, href?: string, image?: string, tag?: string }} s
 * @param {{ headingTag?: HeadingTag }} [opts]
 */
export function storyCard(ctx, s, { headingTag = 'h3' } = {}) {
  const title = s.href ? html`<a class="card__link" href="${url(s.href)}">${s.title}</a>` : s.title;
  return html`<article class="card card--media card--story">
    <div class="card__media">${img(ctx, s.image ?? 'story', { decorative: true })}</div>
    <div class="card__body">
      ${s.tag ? html`<p class="eyebrow">${s.tag}</p>` : ''}
      ${heading(headingTag, 'card__title', title)}
      <p class="card__text">${s.summary}</p>
      ${s.href ? html`<p class="card__more" aria-hidden="true">Read the story ${icon('arrow-right')}</p>` : ''}
    </div>
  </article>`;
}

/** @param {string} slug */
const titleCase = (slug) => slug.replace(/-and-/g, ' & ').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Event card: media on top (a photo, or a YouTube video's thumbnail with a play badge),
 * a date badge, chips, title and time. The WHOLE CARD opens a modal (there are no event
 * pages): the large photo or a click-to-load video, chips, title, date and time, place,
 * and the description. Without JS the description shows on the card ("dialog" module).
 * @param {BuildContext} ctx
 * @param {import('../lib/types.mjs').ChurchEvent} e
 * @param {{ headingTag?: HeadingTag, featured?: boolean, filter?: boolean, idPrefix?: string }} [opts]
 *   filter: add the data-filter-item / data-show tokens used by the location chips
 *   idPrefix: keeps modal ids unique when the same event appears twice on a page
 */
export function eventCard(ctx, e, { headingTag = 'h3', featured = false, filter = false, idPrefix = 'ev' } = {}) {
  const branches = ctx.data.locations.branches.map((b) => b.slug);
  const tokens = [...(e.branch === 'all' ? branches : [e.branch]), ...(e.type === 'ministry' ? ['ministry'] : [])].join(' ');
  const id = `${idPrefix}-${e.id}`;
  const vid = e.media ? youtubeId(e.media) : null;
  const still = vid ? videoThumb(vid) ?? 'sermon' : e.media;
  const time = `${formatTime(e.start)}${e.end ? ` to ${formatTime(e.end)}` : ''}`;
  const place = `${branchName(ctx, e.branch)}${isKnown(/** @type {any} */ (e).venue) ? ` · ${/** @type {any} */ (e).venue}` : ''}`;
  const chips = html`${featured ? html`<span class="chip chip--accent">Featured</span>` : ''}
    <span class="chip">${branchName(ctx, e.branch)}</span>
    ${e.ministry ? html`<span class="chip">${titleCase(e.ministry)}</span>` : ''}
    ${e.sample ? html`<span class="chip chip--sample">Sample</span>` : ''}`;

  return html`<article${attrs({
    class: ['card', 'card--event', still && 'card--event-media', featured && 'card--featured'],
    'data-filter-item': filter ? '' : null,
    'data-show': filter ? tokens : null,
    'data-dialog-trigger': '',
  })}>
    ${still
      ? html`<div class="card--event__media">${img(ctx, /** @type {string} */ (still), { decorative: true, sizes: '(min-width: 1040px) 420px, (min-width: 760px) 50vw, 100vw' })}${
          vid ? html`<span class="card__play" aria-hidden="true">${icon('play')}</span>` : ''
        }</div>`
      : ''}
    <p class="event-date" aria-hidden="true">
      <span class="event-date__day">${formatDate(e.start, { day: 'numeric' })}</span>
      <span class="event-date__month">${formatDate(e.start, { month: 'short' })}</span>
    </p>
    <div class="card--event__body">
      <div class="card__chips">${chips}</div>
      ${heading(headingTag, 'card__title', html`<button type="button" class="card__open" data-dialog-open="${id}" aria-haspopup="dialog">${e.title}</button>`)}
      <p class="card__meta">${icon('calendar')}<time datetime="${isoDate(e.start)}">${formatDate(e.start, { weekday: 'short', day: 'numeric', month: 'long' })} · ${formatTime(e.start)}</time></p>
      ${featured ? html`<p class="card__text">${e.summary}</p>` : html`<p class="card__full" data-dialog-fallback="${id}">${e.summary}</p>`}
    </div>
    <dialog class="modal modal--announcement" id="${id}" aria-labelledby="${id}-title">
      <div class="ann-modal">
        <button type="button" class="modal__close ann-modal__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
        ${vid
          ? html`<div class="ann-modal__media ann-modal__media--video">${videoFacade(ctx, { videoId: vid, title: e.title })}</div>`
          : still
            ? html`<div class="ann-modal__media">${img(ctx, /** @type {string} */ (still), { decorative: true, sizes: '(min-width: 760px) 720px, 100vw' })}</div>`
            : ''}
        <div class="ann-modal__body">
          <p class="card__chips">${chips}</p>
          <h2 class="modal__title ann-modal__title" id="${id}-title">${e.title}</h2>
          <p class="ann-modal__meta">${icon('calendar')}<time datetime="${isoDate(e.start)}">${formatDate(e.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</time><span aria-hidden="true">·</span>${icon('clock')}${time}</p>
          <p class="ann-modal__meta">${icon('map-pin')}${place}</p>
          <p class="ann-modal__lead">${e.summary}</p>
          ${e.sample ? html`<p class="muted">This is a sample event. Real events will come from ChurchTrac or the website editor.</p>` : ''}
        </div>
      </div>
    </dialog>
  </article>`;
}

/**
 * Leader card (lead pastors, elders, executive pastors): photo, title, name and one
 * short word of encouragement (clamped to three lines). The whole card opens a PROFILE
 * modal: "NAME – TITLE" with an accent rule, their word, the full bio and family on the
 * left, a tall portrait on the right (photo on top on phones). Without JS the full word
 * shows on the card instead.
 * Samples carry a "Sample" chip and never a real photo.
 * @param {BuildContext} ctx
 * @param {Person} p
 * @param {{ headingTag?: HeadingTag, idPrefix?: string, showBranch?: boolean }} [opts]
 *   idPrefix: keeps modal ids unique when the same person appears twice on a page
 *   showBranch: executive pastors on Our People show their location
 */
export function leaderCard(ctx, p, { headingTag = 'h3', idPrefix = 'leader', showBranch = false } = {}) {
  const real = Boolean(p.approved && !p.sample && p.photo);
  const photo = /** @type {string} */ (p.photo);
  const branch = showBranch && p.branch ? ctx.data.locations.branches.find((b) => b.slug === p.branch) : undefined;
  // Until a real (approved) photo exists, a soft version of the logo icon stands in.
  const picture = (/** @type {string} */ sizes) =>
    real ? img(ctx, photo, { alt: '', decorative: true, sizes }) : html`<span class="leader-photo-placeholder">${logo('icon', { mono: true })}</span>`;
  const id = `${idPrefix}-${p.id}`;
  const word = isKnown(p.word) ? stripDraft(p.word ?? '') : '';
  const bio = isKnown(p.bio) ? stripDraft(p.bio ?? '') : '';
  const paragraphs = bio.split(/\n\s*\n/).filter(Boolean);
  const spouse = isKnown(p.spouse) ? p.spouse : '';
  const chips = html`${p.sample ? html`<span class="chip chip--sample">Sample</span>` : ''}${isKnown(p.title) ? html`<span class="chip chip--role">${p.title}</span>` : ''}${
    branch ? html`<span class="chip chip--place">${icon('map-pin')}${branch.name}</span>` : ''
  }`;
  const signature = [p.title, branch?.name].filter((x) => isKnown(x)).join(' · ');

  const opens = Boolean(word || bio);
  return html`<article class="leader-card${opens ? ' has-story' : ''}"${opens ? html` data-dialog-trigger` : ''}>
    <div class="leader-card__photo">${real ? img(ctx, photo, { alt: p.name, sizes: '(min-width: 960px) 280px, 50vw' }) : picture('')}</div>
    <div class="leader-card__body">
      <p class="leader-card__chips">${chips}</p>
      ${heading(headingTag, 'leader-card__name', p.name)}
      ${spouse ? html`<p class="leader-card__spouse">with ${spouse}</p>` : ''}
      ${word ? html`<p class="leader-card__word">${word}</p>` : ''}
      ${opens
        ? html`<button type="button" class="leader-card__open" data-dialog-open="${id}" aria-haspopup="dialog" hidden>
            View profile${icon('arrow-right')}<span class="sr-only">: ${p.name}</span>
          </button>`
        : ''}
    </div>
    ${word || bio
      ? html`<dialog class="modal modal--profile" id="${id}" aria-labelledby="${id}-title">
          <div class="profile">
            <button type="button" class="modal__close profile__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
            <div class="profile__text">
              ${p.sample ? html`<p class="leader-card__chips"><span class="chip chip--sample">Sample</span></p>` : ''}
              <h2 class="profile__name" id="${id}-title">${p.name}${signature ? html`<span class="profile__dash" aria-hidden="true"> – </span><span class="profile__role">${signature}</span>` : ''}</h2>
              <span class="profile__rule" aria-hidden="true"></span>
              ${word ? html`<p class="profile__word">${word}</p>` : ''}
              ${paragraphs.map((t) => html`<p>${t}</p>`)}
              ${spouse ? html`<p class="profile__family">${icon('heart')} Married to ${spouse}</p>` : ''}
            </div>
            <div class="profile__photo">${real ? img(ctx, photo, { alt: p.name, sizes: '(min-width: 900px) 420px, 100vw' }) : picture('')}</div>
          </div>
        </dialog>`
      : ''}
  </article>`;
}

/**
 * Ministry tile: name, location tag, who it's for and when it meets.
 * The location tag is what puts one ministry on /ministries/ AND on its branch page.
 * @param {BuildContext} ctx
 * @param {any} m  ministries.json entry
 * @param {{ headingTag?: HeadingTag, filter?: boolean, link?: boolean }} [opts]
 *   filter: data-branch for the location chips · link: name links to /ministries/#slug
 */
export function ministryTile(ctx, m, { headingTag = 'h3', filter = false, link = false } = {}) {
  const branch = m.branch ?? 'all';
  const name = link ? html`<a class="ministry-tile__link" href="${url(`/ministries/#${m.slug}`)}">${m.name}</a>` : m.name;
  return html`<li${attrs({ class: 'ministry-tile', id: link ? null : m.slug, 'data-filter-item': filter ? '' : null, 'data-branch': filter ? branch : null })}>
    <p class="ministry-tile__chips">
      ${m.sample ? html`<span class="chip chip--sample">Sample</span>` : m.note ? html`<span class="chip chip--sample">${m.note}</span>` : ''}
      <span class="chip chip--place${branch === 'all' ? ' chip--place-all' : ''}">${icon('map-pin')}${branchName(ctx, branch)}</span>
    </p>
    ${heading(headingTag, 'ministry-tile__name', name)}
    ${isKnown(m.summary) && m.summary !== 'Details coming soon.' ? html`<p class="ministry-tile__summary">${stripDraft(m.summary)}</p>` : ''}
    <dl class="ministry-tile__facts">
      <div><dt>${icon('users')}<span class="sr-only">Who it's for</span></dt><dd>${isKnown(m.forWho) ? m.forWho : 'Who it’s for: coming soon'}</dd></div>
      <div><dt>${icon('clock')}<span class="sr-only">When it meets</span></dt><dd>${isKnown(m.meets) ? m.meets : 'Meeting times coming soon'}</dd></div>
    </dl>
  </li>`;
}

/**
 * Ministry update (posts.json; a CMS post type in Part C): a few words, one or two
 * photos and optional YouTube links (click-to-load facades).
 * @param {BuildContext} ctx
 * @param {any} p  posts.json entry
 * @param {{ headingTag?: HeadingTag, filter?: boolean }} [opts]
 */
export function postCard(ctx, p, { headingTag = 'h3', filter = false } = {}) {
  const ministry = ctx.data.ministries.ministries.find((/** @type {any} */ m) => m.slug === p.ministry);
  const article = articleHref(ctx, p.id);
  const photos = (p.photos ?? []).slice(0, 2);
  return html`<li${attrs({ class: 'post-card', 'data-filter-item': filter ? '' : null, 'data-branch': filter ? p.branch ?? 'all' : null })}>
    <article class="post-card__inner">
      ${photos.length
        ? html`<div class="post-card__photos post-card__photos--${photos.length}">${photos.map((/** @type {string} */ key) => img(ctx, key, { decorative: true, sizes: '(min-width: 960px) 280px, 50vw' }))}</div>`
        : ''}
      <div class="post-card__body">
        <p class="post-card__chips">
          ${p.sample ? html`<span class="chip chip--sample">Sample</span>` : ''}
          ${ministry ? html`<span class="chip chip--role">${ministry.name}</span>` : ''}
          <span class="chip chip--place">${icon('map-pin')}${branchName(ctx, p.branch ?? 'all')}</span>
        </p>
        ${heading(headingTag, 'post-card__title', article ? html`<a class="post-card__link" href="${url(article)}">${p.title}</a>` : p.title)}
        <p class="post-card__date"><time datetime="${isoDate(p.date)}">${formatDate(p.date)}</time></p>
        <p class="post-card__text">${p.text}</p>
        ${article ? html`<p>${arrowLink({ label: 'Read the full update', href: article })}</p>` : ''}
        ${(p.youtube ?? []).map((/** @type {{ videoId: string, title: string }} */ v) => videoFacade(ctx, { videoId: v.videoId, title: v.title, poster: 'sermon', demo: Boolean(p.sample) }))}
      </div>
    </article>
  </li>`;
}
