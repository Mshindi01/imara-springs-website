// @ts-check
/**
 * The dashboard: what needs attention, recent changes and quick actions, for the
 * signed-in role.
 */
import * as store from '../store.js';
import { h, icon, when } from '../dom.js';
import { SCREENS } from '../schema.js';
import { isPending } from '../form.js';
import { youtubeId } from '../media.js';
import { roleLabel } from '../app.js';

/** Count "[CONFIRM…]" and "[Draft]" placeholders in a value. @param {any} v @returns {number} */
const countPending = (v) => (v == null ? 0 : typeof v === 'string' ? (isPending(v) ? 1 : 0) : typeof v === 'object' ? Object.values(v).reduce((n, x) => n + countPending(x), 0) : 0);

/** @param {import('../app.js').Page} page */
export function render(page) {
  const d = store.data();
  const u = store.user();
  const can = (/** @type {string} */ id) => !!u && !!SCREENS.find((s) => s.id === id)?.roles.includes(/** @type {any} */ (u.role));
  const link = (/** @type {string} */ id, /** @type {string} */ hash = '') => page.href(`/studio/${id}/${hash}`);

  const people = ['leadPastors', 'foundingPastors', 'elders', 'executivePastors'].flatMap((k) => d.people?.[k] ?? []);
  const unapproved = people.filter((/** @type {any} */ p) => !p.approved && !p.sample).length;
  const stories = (d.stories?.stories ?? []).filter((/** @type {any} */ s) => !s.approved && !s.sample).length;
  const noPermission = (d.stories?.stories ?? []).filter((/** @type {any} */ s) => !s.sample && !s.permission?.given).length;
  const weekEnd = Date.now() + 7 * 864e5;
  const thisWeek = (d.events?.events ?? []).filter((/** @type {any} */ e) => {
    const t = Date.parse(e.start);
    return t >= Date.now() - 864e5 && t <= weekEnd;
  });
  const emptyActions = (d.pillars?.pillars ?? []).flatMap((/** @type {any} */ p) => p.actions ?? []).filter((/** @type {any} */ a) => !a.href).length;
  const hidden = (d.locations?.branches ?? []).map((/** @type {any} */ b) => ({
    b,
    missing: [
      !(b.services ?? []).some((/** @type {any} */ s) => s.time && !isPending(s.time)) && 'service times',
      !(b.youtube?.latest ?? []).some((/** @type {any} */ v) => v?.id) && 'sermons',
      ![b.venue?.address, b.venue?.mapQuery].some((v) => v && !isPending(v)) && 'map',
      !(b.social ?? []).some((/** @type {any} */ s) => s.url) && 'socials',
    ].filter(Boolean),
  }));
  const live = (d.locations?.branches ?? []).filter((/** @type {any} */ b) => youtubeId(b.live?.url));
  const pending = countPending(Object.fromEntries(Object.entries(d).filter(([k]) => k !== 'studio')));

  /** @type {[boolean, string, string, string][]} [show, icon, text, href] */
  const attention = [
    [can('people') && unapproved > 0, 'user-round', `${unapproved} ${unapproved === 1 ? 'person is' : 'people are'} waiting for approval`, link('people')],
    [can('stories') && stories > 0, 'book-open', `${stories} ${stories === 1 ? 'story is' : 'stories are'} waiting for approval`, link('stories')],
    [can('stories') && noPermission > 0, 'shield', `${noPermission} ${noPermission === 1 ? 'story has' : 'stories have'} no permission recorded`, link('stories')],
    [can('events'), 'calendar-days', thisWeek.length ? `${thisWeek.length} event${thisWeek.length === 1 ? '' : 's'} in the next 7 days` : 'No events in the next 7 days', link('events')],
    [can('pillars') && emptyActions > 0, 'circle-dot', `${emptyActions} pillar button${emptyActions === 1 ? ' is' : 's are'} still waiting for a link`, link('pillars')],
    [can('settings') && pending > 0, 'triangle-alert', `${pending} words or details are still marked "to confirm" (look for the yellow labels)`, ''],
    ...hidden
      .filter((x) => x.missing.length && can('locations') && (u?.role !== 'branch' || x.b.slug === u.branch))
      .map((x) => /** @type {[boolean, string, string, string]} */ ([true, 'map-pin', `${x.b.name}: no ${x.missing.join(', ')} yet (those sections are hidden)`, link('locations', `#edit=0:${x.b.slug}`)])),
  ];

  const recent = store.history().slice(0, 6);
  const quick = [
    ['posts', 'megaphone', 'Post an announcement'],
    ['events', 'calendar-days', 'Add an event'],
    ['locations', 'radio', 'Go live'],
    ['people', 'user-round', 'Approve people'],
    ['theme', 'palette', 'Theme of the year'],
  ].filter(([id]) => can(id));

  page.root.append(
    h('p', { class: 's-hello', text: `Hello ${u?.name ?? ''}. You’re signed in as ${roleLabel(u?.role ?? 'admin')}${u?.branch ? ` at ${d.locations?.branches?.find((/** @type {any} */ b) => b.slug === u.branch)?.name ?? u.branch}` : ''}.` }),
    live.length ? h('p', { class: 's-note s-note--live' }, h('span', { class: 's-live__dot', 'aria-hidden': 'true' }), `Live now: ${live.map((/** @type {any} */ b) => b.name).join(', ')}`) : null,
    h(
      'div',
      { class: 's-dash' },
      h(
        'section',
        { class: 's-card' },
        h('h2', { class: 's-h2', text: 'Needs attention' }),
        h(
          'ul',
          { class: 's-attn', role: 'list' },
          attention.filter(([show]) => show).map(([, ic, text, href]) => h('li', {}, href ? h('a', { href }, icon(ic), h('span', { text }), icon('chevron-right')) : h('p', { class: 's-attn__plain' }, icon(ic), h('span', { text }))))
        )
      ),
      h(
        'section',
        { class: 's-card' },
        h('h2', { class: 's-h2', text: 'Quick actions' }),
        h('ul', { class: 's-quick', role: 'list' }, quick.map(([id, ic, label]) => h('li', {}, h('a', { class: 's-quick__btn', href: link(id) }, icon(ic), label))))
      ),
      h(
        'section',
        { class: 's-card' },
        h('h2', { class: 's-h2', text: 'Recent changes' }),
        recent.length
          ? h('ul', { class: 's-recent', role: 'list' }, recent.map((r) => h('li', {}, h('strong', { text: r.label }), h('span', { text: ` · ${r.by} · ${when(r.at)}` }))))
          : h('p', { class: 's-field__help', text: 'Nothing saved on this device yet.' }),
        recent.length ? h('a', { href: link('history-log') }, 'See all changes') : null
      )
    )
  );
}
