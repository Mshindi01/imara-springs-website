// @ts-check
/**
 * Generated branch pages: /locations/<slug>/ for every branch in locations.json
 * (CONTENT §3 "Each branch page"), sections in this order:
 *   1 hero + key facts · 2 buttons (in the hero) · 2b #live: the live service player, border to
 *   border (ONLY while the branch's live link is set) · 3 map ·
 *   4a lead pastor serving here (ONLY when a lead pastor's "serves" lists this branch) ·
 *   4b executive pastors (people.json executivePastors with this "branch") · 5 #sermons ·
 *   6 Dream Team (only when the list has people) · 6b ministries here (tagged with this branch
 *   or "all") + their updates · 7 happening · 8 #give · 9 "New here?" (layout)
 *
 * Contract for every file in src/templates/: export `routes(ctx)` returning
 * GeneratedPage[] ({ route, meta, render }). tools/build.mjs renders each one
 * through the layout, exactly like a page module.
 */
import { html } from '../lib/html.mjs';
import { absoluteUrl } from '../lib/url.mjs';
import { isKnown, stripDraft, phone } from '../lib/format.mjs';
import { sortedAnnouncements, branchLeaders, liveOf, hasSermons, ministryPlaces } from '../lib/data.mjs';
import { icon } from '../partials/icon.mjs';
import { button, arrowLink } from '../partials/button.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { mapFacade } from '../partials/map-facade.mjs';
import { videoFacade } from '../partials/video-facade.mjs';
import { personCard, announcementCard, leaderCard, ministryTile, postCard } from '../partials/cards.mjs';
import { modal } from '../partials/dialog.mjs';
import { livePlayer } from '../partials/live-player.mjs';
import { media } from '../partials/media.mjs';
import { sermonResources } from '../partials/sermon-resources.mjs';
import { teamCard } from '../partials/team-card.mjs';
import { socialAccounts, socialButtons } from '../partials/social-buttons.mjs';
import { paybill, mpesaSteps, phoneLink } from '../partials/giving.mjs';
import { sampleLabels } from '../lib/samples.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').GeneratedPage} GeneratedPage */
/** @typedef {import('../lib/types.mjs').Branch} Branch */

const SERMON_SLOTS = ['Latest message', 'The week before', 'Two weeks ago'];

/** "{branch}" → the branch name. @param {string} text @param {Branch} b */
const fill = (text, b) => stripDraft(text).replaceAll('{branch}', b.name);

/**
 * @param {BuildContext} ctx
 * @returns {GeneratedPage[]}
 */
export function routes(ctx) {
  return ctx.data.locations.branches.map((b) => ({
    route: `/locations/${b.slug}/`,
    meta: pageMeta(ctx, b),
    render: (/** @type {BuildContext} */ c) => renderBranch(c, b),
  }));
}

/** @param {BuildContext} ctx @param {Branch} b @returns {import('../lib/types.mjs').PageMeta} */
function pageMeta(ctx, b) {
  const { site } = ctx;
  const where = isKnown(b.area) && b.area !== b.name ? ` in ${b.area}` : '';
  const venueKnown = isKnown(b.venue.name);
  const addressKnown = isKnown(b.venue.address);
  return {
    title: b.name,
    description: `${b.name} is one of the homes of ${site.name}${where}. Service times, directions, sermons and giving.`,
    bodyClass: 'page-anchored', // #sermons, #give: see layout.css
    modules: ['read-out', 'facade', 'dialog', 'copy', ...(liveOf(b) ? ['live'] : [])],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Church',
          name: `${b.name} · ${site.name}`,
          url: absoluteUrl(`/locations/${b.slug}/`),
          description: `${b.name}, one of the homes of ${site.name}.`,
          ...(b.phone && phone(b.phone).tel ? { telephone: phone(b.phone).tel?.replace('tel:', '') } : {}),
          parentOrganization: { '@id': `${absoluteUrl('/')}#church` },
          ...(venueKnown || addressKnown
            ? {
                location: {
                  '@type': 'Place',
                  ...(venueKnown ? { name: b.venue.name } : {}),
                  ...(addressKnown ? { address: { '@type': 'PostalAddress', streetAddress: b.venue.address, addressCountry: 'KE' } } : {}),
                },
              }
            : {}),
          // address / geo / openingHours: added when the branch details are confirmed
        }
      ],
    },
  };
}

/**
 * What this branch has. Every section below renders ONLY when it has content, so a new
 * branch starts as a short page (hero + whatever is known) and grows as the admin adds
 * sermons, announcements, teams, ministries… (Part C: the same rule, driven by the CMS).
 * @param {BuildContext} ctx @param {Branch} b
 */
function branchHas(ctx, b) {
  const { leads } = branchLeaders(ctx.data.people, b.slug);
  return {
    map: [b.venue.address, b.venue.mapQuery, b.venue.directionsUrl].some(isKnown),
    pastors: leads.length > 0 || (b.teams ?? []).length > 0,
    sermons: hasSermons(b),
    ministries:
      ctx.data.ministries.ministries.some((m) => runsAt(ctx, m, b.slug)) ||
      ctx.data.posts.posts.some((p) => p.branch === b.slug || p.branch === 'all'),
    happening: sortedAnnouncements(ctx.data.announcements.announcements, { branch: b.slug, limit: 1 }).length > 0,
    give: Boolean(b.give.paybill) || isKnown(b.give.writeup),
  };
}

/** @param {BuildContext} ctx @param {Branch} b */
function renderBranch(ctx, b) {
  const copy = ctx.data.locations.branchPage;
  const services = b.services.filter((s) => isKnown(s.time));
  const live = liveOf(b);
  const has = branchHas(ctx, b);
  return html`${pageHero({
      className: 'page-hero--branch',
      backdrop: b.heroMedia ? media(ctx, b.heroMedia, { decorative: true, eager: true }) : undefined,
      eyebrow: isKnown(b.area) && b.area !== b.name ? `${copy.eyebrow} · ${b.area}` : copy.eyebrow,
      title: b.name,
      lead: isKnown(b.welcome) ? b.welcome : copy.welcomeFallback,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Locations', href: '/locations/' }, { label: b.name }],
      facts: [
        ...(services.length
          ? [{ icon: 'clock', label: 'Sunday services', value: html`${services.map((s) => html`<span>${s.day} · ${s.time}${isKnown(s.name) ? ` · ${s.name}` : ''}</span>`)}` }]
          : []),
        ...(isKnown(b.venue.name) ? [{ icon: 'map-pin', label: 'Venue', value: b.venue.name }] : []),
        ...(b.phone ? [{ icon: 'phone', label: copy.phoneLabel, value: phoneLink(b.phone, { className: 'page-hero__phone' }) }] : []),
      ],
      buttons: [
        ...(isKnown(b.venue.directionsUrl) ? [{ label: 'Get directions', href: b.venue.directionsUrl, external: true, variant: /** @type {const} */ ('primary') }] : []),
        ...(live ? [{ label: 'Join live', href: '#live', variant: /** @type {const} */ ('primary'), iconName: 'radio' }] : []),
        ...(has.sermons ? [{ label: 'Watch sermons', href: '#sermons', variant: /** @type {const} */ ('outline-on-dark'), iconName: 'play' }] : []),
        ...(has.give ? [{ label: `Give to ${b.name}`, href: '#give', variant: /** @type {const} */ ('outline-on-dark'), iconName: 'hand-heart' }] : []),
      ],
    })}
    ${live ? livePlayer(ctx, b, live) : ''}
    ${has.map ? findUs(b, copy) : ''}
    ${has.pastors ? pastors(ctx, b, copy) : ''}
    ${has.sermons ? sermons(ctx, b, copy) : ''}
    ${dreamTeam(ctx, b, copy)}
    ${has.ministries ? ministries(ctx, b) : ''}
    ${has.happening ? happening(ctx, b, copy) : ''}
    ${socials(b)}
    ${has.give ? give(ctx, b, copy) : ''}`;
}

/** 3 · Map (click-to-load) + the address. @param {Branch} b @param {any} copy */
function findUs(b, copy) {
  const label = isKnown(b.venue.name) ? b.venue.name : b.name;
  return html`<section class="section branch-map" aria-labelledby="map-title">
    <div class="container split branch-map__grid">
      <div class="stack" data-reveal>
        <p class="eyebrow">Visit us</p>
        <h2 id="map-title">${copy.mapTitle}</h2>
        <p class="muted">${isKnown(b.venue.address) ? b.venue.address : 'The address is coming soon.'}</p>
        ${isKnown(b.venue.directionsUrl) ? html`<p>${arrowLink({ label: 'Get directions', href: b.venue.directionsUrl, external: true })}</p>` : ''}
      </div>
      <div data-reveal style="--i: 1">${mapFacade({ query: b.venue.mapQuery, label, directionsUrl: b.venue.directionsUrl })}</div>
    </div>
  </section>`;
}

/**
 * 4 · "Your pastors": the leaders of this branch, from people.json (the same records as
 *   Our People), in one section:
 *   4a "Lead Pastor at {branch}": rendered ONLY when a lead pastor also serves here;
 *   4b "Our teams": Advisory + Pastorate as WIDE TEAM PHOTOS (no individual profiles at
 *       branch level, decided 2026-12-02); tapping one opens a wide modal with who's who.
 * Cards open the full story in a modal ("dialog" module).
 * @param {BuildContext} ctx @param {Branch} b @param {any} copy
 */
function pastors(ctx, b, copy) {
  const { leads } = branchLeaders(ctx.data.people, b.slug);
  const teams = b.teams ?? [];
  const grid = (/** @type {import('../lib/types.mjs').Person[]} */ list) =>
    html`<ul class="leader-grid" role="list" data-reveal-stagger>${list.map((p) => html`<li>${leaderCard(ctx, p, { headingTag: 'h4' })}</li>`)}</ul>`;
  return html`<section class="section section--mist branch-pastors" aria-labelledby="pastors-title">
    <div class="container">
      <div class="section-head" data-reveal>
        <p class="eyebrow">${b.name}</p>
        <h2 id="pastors-title">${copy.pastorsTitle}</h2>
      </div>
      <div class="leader-groups${leads.length && teams.length ? ' leader-groups--two' : ''}">
        ${leads.length
          ? html`<section class="leader-group" aria-labelledby="lead-title">
              <h3 class="leader-group__title" id="lead-title">${fill(leads.length > 1 ? copy.leadTitlePlural : copy.leadTitle, b)}</h3>
              <p class="leader-group__text">${fill(copy.leadText, b)}</p>
              ${grid(leads)}
            </section>`
          : ''}
        ${teams.length
          ? html`<section class="leader-group" aria-labelledby="teams-title">
              <h3 class="leader-group__title" id="teams-title">${copy.teamsTitle}</h3>
              <p class="leader-group__text">${fill(copy.teamsText, b)}</p>
              <div class="team-grid" data-reveal-stagger>${teams.map((team) => teamCard(ctx, team, { idPrefix: `team-${b.slug}`, headingTag: 'h4' }))}</div>
            </section>`
          : ''}
      </div>
    </div>
  </section>`;
}

/** 5 · #sermons: the latest 3 messages as click-to-load facades. @param {BuildContext} ctx @param {Branch} b @param {any} copy */
function sermons(ctx, b, copy) {
  const channel = isKnown(b.youtube.channelUrl) ? b.youtube.channelUrl : null;
  return html`<section class="section section--deep branch-sermons" id="sermons" aria-labelledby="sermons-title">
    <div class="container">
      <div class="section-bar" data-reveal>
        <div class="stack">
          <p class="eyebrow eyebrow--on-dark">Sermons</p>
          <h2 id="sermons-title">${copy.sermonsTitle}</h2>
          <p>${fill(copy.sermonsText, b)}</p>
        </div>
        ${channel ? button({ label: 'Watch on YouTube', href: channel, external: true, variant: 'outline-on-dark' }) : ''}
      </div>
      <ul class="branch-sermons__list" role="list" tabindex="0" aria-labelledby="sermons-title" data-reveal-stagger>
        ${b.youtube.latest.filter((v) => v?.id).slice(0, SERMON_SLOTS.length).map((v, i) => html`<li class="branch-sermons__item">
            ${videoFacade(ctx, { videoId: v.id, title: v.title ?? SERMON_SLOTS[i] })}
            ${sermonResources({ id: `${b.slug}-${i}`, title: v.title, resources: /** @type {any} */ (v).resources ?? [] })}
          </li>`)}
      </ul>
    </div>
  </section>`;
}

/**
 * 6b · Ministries at this branch: every ministries.json entry tagged with this branch
 * (or "all", marked "All locations"), so one entry shows here AND on /ministries/.
 * Then this branch's ministry updates (posts.json), when there are any.
 * @param {BuildContext} ctx @param {Branch} b
 */
/** @param {BuildContext} ctx @param {any} m @param {string} slug */
function runsAt(ctx, m, slug) {
  const at = ministryPlaces(m, ctx.data.locations.branches);
  return at === 'all' || at.includes(slug);
}

function ministries(ctx, b) {
  const copy = ctx.data.ministries.page;
  const list = ctx.data.ministries.ministries
    .filter((m) => runsAt(ctx, m, b.slug))
    .sort((x, y) => Number(ministryPlaces(x, ctx.data.locations.branches) === 'all') - Number(ministryPlaces(y, ctx.data.locations.branches) === 'all'));
  const posts = ctx.data.posts.posts.filter((p) => p.branch === b.slug || p.branch === 'all').sort((x, y) => y.date.localeCompare(x.date));
  return html`<section class="section branch-ministries" aria-labelledby="ministries-title">
    <div class="container">
      <div class="section-bar" data-reveal>
        <div class="stack">
          <p class="eyebrow">Get involved</p>
          <h2 id="ministries-title">${fill(copy.branchTitle, b)}</h2>
          <p class="muted">${copy.branchText}</p>
        </div>
        ${arrowLink({ label: 'All ministries', href: '/ministries/' })}
      </div>
      ${list.length
        ? html`<ul class="ministry-grid" role="list" data-reveal-stagger>${list.map((m) => ministryTile(ctx, m, { link: true }))}</ul>`
        : html`<p class="branch-pending" data-reveal>${icon('users')} ${fill(copy.branchEmpty, b)}</p>`}
      ${posts.length
        ? html`<div class="ministry-updates">
            <h3 class="ministry-updates__title">Latest updates</h3>
            <ul class="post-grid" role="list">${posts.map((p) => postCard(ctx, p, { headingTag: 'h4' }))}</ul>
          </div>`
        : ''}
    </div>
  </section>`;
}

/** 6 · The Dream Team: rendered only when there are people in it. @param {BuildContext} ctx @param {Branch} b @param {any} copy */
function dreamTeam(ctx, b, copy) {
  if (!b.dreamTeam.length) return '';
  return html`<section class="section branch-team" aria-labelledby="team-title">
    <div class="container">
      <div class="section-head" data-reveal>
        <p class="eyebrow">Serving at ${b.name}</p>
        <h2 id="team-title">${copy.dreamTeamTitle}</h2>
        <p>${fill(copy.dreamTeamText, b)}</p>
      </div>
      <ul class="branch-team__grid" role="list" data-reveal-stagger>
        ${b.dreamTeam.map((p) => html`<li>${personCard(ctx, p)}</li>`)}
      </ul>
    </div>
  </section>`;
}

/** 7 · Happening at <branch>. @param {BuildContext} ctx @param {Branch} b @param {any} copy */
function happening(ctx, b, copy) {
  const items = sortedAnnouncements(ctx.data.announcements.announcements, { branch: b.slug, limit: 3 });
  return html`<section class="section branch-happening" aria-labelledby="happening-title">
    <div class="container">
      <div class="section-bar" data-reveal>
        <div class="stack">
          <p class="eyebrow">What's on</p>
          <h2 id="happening-title">${fill(copy.happeningTitle, b)}</h2>
        </div>
        ${arrowLink({ label: 'Full calendar', href: '/events/' })}
      </div>
      ${items.length
        ? html`<ul class="branch-happening__grid" role="list" data-reveal-stagger>
            ${items.map((a) => html`<li>${announcementCard(ctx, a)}</li>`)}
          </ul>`
        : html`<p class="branch-pending">${icon('calendar')} Nothing is scheduled right now. Check back soon.</p>`}
    </div>
  </section>`;
}

/**
 * 7b · Follow {branch}: this branch's own social accounts. Rendered ONLY when it has some
 * (no section at all otherwise). Buttons share the row: 1 = full width, 2 = halves, 3 = thirds.
 * @param {Branch} b
 */
function socials(b) {
  const accounts = socialAccounts(b.social);
  if (!accounts.length) return '';
  const anySample = sampleLabels() && accounts.some((a) => a.sample);
  return html`<section class="section section--mist branch-socials" aria-labelledby="socials-title">
    <div class="container">
      <div class="section-head" data-reveal>
        <p class="eyebrow">Socials</p>
        <h2 id="socials-title">Follow ${b.name}</h2>
      </div>
      <div data-reveal>${socialButtons(accounts)}</div>
      ${anySample ? html`<p class="people-note">${icon('info')} Buttons marked "Sample" show the layout only; they will link to the real accounts once confirmed.</p>` : ''}
    </div>
  </section>`;
}

/**
 * 8 · #give: deep gradient card with the branch's M-Pesa paybill (copyable). "How to give"
 * opens the step-by-step M-Pesa modal (without JS the steps show in the card).
 * @param {BuildContext} ctx @param {Branch} b @param {any} copy
 */
function give(ctx, b, copy) {
  const dialogId = `give-mpesa-${b.slug}`;
  const number = b.give.paybill;
  const m = ctx.data.give.mpesa;
  return html`<section class="section branch-give" id="give" aria-labelledby="give-title">
    <div class="container">
      <div class="give-card" data-reveal>
        <span class="give-card__orbit" aria-hidden="true"></span>
        <span class="give-card__icon" aria-hidden="true">${icon('hand-heart')}</span>
        <div class="give-card__text stack">
          <p class="eyebrow eyebrow--on-dark">Generosity</p>
          <h2 id="give-title">${fill(copy.giveTitle, b)}</h2>
          <p>${isKnown(b.give.writeup) ? b.give.writeup : fill(copy.giveFallback, b)}</p>
          ${number
            ? html`${paybill(number, { name: b.name, onDark: true })}
                <p class="give-card__account">Account: ${m.account}</p>
                <div class="give-card__steps" data-dialog-fallback="${dialogId}">${mpesaSteps(ctx, number)}</div>`
            : html`<p class="give-card__note">${icon('info')} ${copy.giveSoon.text}</p>`}
        </div>
        <div class="give-card__buttons">
          ${number ? button({ label: 'How to give', variant: 'primary', iconName: 'smartphone', extra: { 'data-dialog-open': dialogId, 'aria-haspopup': 'dialog', hidden: true } }) : ''}
          ${button({ label: 'Why we give', href: '/give/', variant: 'outline-on-dark' })}
        </div>
      </div>
    </div>
    ${number
      ? modal({
          id: dialogId,
          title: `Give to ${b.name} by M-Pesa`,
          body: html`${paybill(number, { name: b.name })}
            ${mpesaSteps(ctx, number)}
            <p class="muted">${copy.giveSoon.text}</p>`,
          actions: button({ label: 'All ways to give', href: '/give/#ways', variant: 'secondary' }),
        })
      : ''}
  </section>`;
}
