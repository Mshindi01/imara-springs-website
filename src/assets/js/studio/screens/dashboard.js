// @ts-check
/**
 * The dashboard, in four plain parts:
 *  1. How the Studio works (three steps).
 *  2. Your locations at a glance: what each branch page shows and what it's waiting for.
 *  3. Things to do, grouped (to approve · to fill in · coming up), each with why it
 *     matters and a button that opens the right screen.
 *  4. Quick actions and recent changes.
 * Everything follows the signed-in role (a branch editor sees only their location).
 */
import * as store from '../store.js';
import { h, icon, when } from '../dom.js';
import { SCREENS, screenById } from '../schema.js';
import { isPending } from '../form.js';
import { youtubeId } from '../media.js';
import { roleLabel } from '../app.js';

const known = (/** @type {any} */ v) => typeof v === 'string' && v.trim() !== '' && !isPending(v);
/** Count "[CONFIRM…]" and "[Draft]" placeholders. @param {any} v @returns {number} */
const countPending = (v) => (v == null ? 0 : typeof v === 'string' ? (isPending(v) ? 1 : 0) : typeof v === 'object' ? Object.values(v).reduce((n, x) => n + countPending(x), 0) : 0);

/**
 * The sections of a branch page and whether each is showing (mirrors branchHas() in
 * src/templates/location.mjs and the Locations sketch).
 * @param {any} b @param {any} d
 * @returns {{ name: string, on: boolean, need: string }[]}
 */
function branchSections(b, d) {
  const visible = (/** @type {any} */ p) => p.approved || p.sample;
  const pastors = (d.people?.leadPastors ?? []).filter((/** @type {any} */ p) => visible(p) && p.serves?.includes(b.slug)).length + (d.people?.executivePastors ?? []).filter((/** @type {any} */ p) => visible(p) && p.branch === b.slug).length + (b.teams ?? []).length;
  return [
    { name: 'Service times', on: (b.services ?? []).some((/** @type {any} */ s) => known(s.time)), need: 'add a service time' },
    { name: 'Find us (map)', on: [b.venue?.address, b.venue?.mapQuery, b.venue?.directionsUrl].some(known), need: 'add the address' },
    { name: 'Pastors & teams', on: pastors > 0, need: 'approve a pastor or add a team' },
    { name: 'Sermons', on: (b.youtube?.latest ?? []).some((/** @type {any} */ v) => v?.id), need: 'add a sermon' },
    { name: 'Announcements', on: (d.announcements?.announcements ?? []).some((/** @type {any} */ a) => a.branch === b.slug || a.branch === 'all'), need: 'post an announcement' },
    { name: 'Ministries', on: (d.ministries?.ministries ?? []).some((/** @type {any} */ m) => m.branch === b.slug || m.branch === 'all'), need: 'tag a ministry here' },
    { name: 'Give', on: known(b.give?.paybill) || known(b.give?.writeup), need: 'add the paybill' },
    { name: 'Follow us', on: (b.social ?? []).some((/** @type {any} */ s) => known(s.url)), need: 'add a social account' },
  ];
}

/** @param {import('../app.js').Page} page */
export function render(page) {
  const d = store.data();
  const u = store.user();
  const can = (/** @type {string} */ id) => !!u && !!SCREENS.find((s) => s.id === id)?.roles.includes(/** @type {any} */ (u.role));
  const link = (/** @type {string} */ id, /** @type {string} */ hash = '') => page.href(`/studio/${id}/${hash}`);
  const branchOf = (/** @type {string} */ slug) => d.locations?.branches?.find((/** @type {any} */ b) => b.slug === slug)?.name ?? slug;

  /* 1. how it works */
  const how = h(
    'section',
    { class: 's-how', 'aria-label': 'How the Studio works' },
    h('p', { class: 's-hello', text: `Hello ${u?.name ?? ''}. You’re signed in as ${roleLabel(u?.role ?? 'church')}${u?.branch ? ` at ${branchOf(u.branch)}` : ''}.` }),
    h(
      'ol',
      { class: 's-how__steps', role: 'list' },
      h('li', {}, h('b', { text: 'Open a screen' }), ' from the menu, or a button below.'),
      h('li', {}, h('b', { text: 'Change words, photos and links.' }), ' The sketch beside the form shows where each one appears.'),
      h('li', {}, h('b', { text: 'Save each section when you’re happy with it.' }), ' A section with changes says “Changed, not saved yet”. In this practice version nothing reaches the website.')
    )
  );

  /* 2. locations at a glance */
  const branches = (d.locations?.branches ?? []).filter((/** @type {any} */ b) => u?.role !== 'branch' || b.slug === u.branch);
  const glance = can('locations')
    ? h(
        'section',
        { class: 's-card' },
        h('h2', { class: 's-h2', text: u?.role === 'branch' ? 'Your location page' : 'Your locations at a glance' }),
        h('p', { class: 's-card__intro', text: 'Each location page shows a section only once it has something in it. Here is what each page shows now.' }),
        h(
          'ul',
          { class: 's-glance', role: 'list' },
          branches.map((/** @type {any} */ b) => {
            const secs = branchSections(b, d);
            const on = secs.filter((s) => s.on).length;
            const live = youtubeId(b.live?.url);
            return h(
              'li',
              { class: 's-glance__card' },
              h('div', { class: 's-glance__head' }, h('h3', { class: 's-h3', text: b.name }), live ? h('span', { class: 's-badge s-badge--bad' }, '● Live now') : null),
              h('div', { class: 's-meter', role: 'img', 'aria-label': `${on} of ${secs.length} sections showing` }, secs.map((s) => h('i', { class: s.on ? 'is-on' : null }))),
              h('p', { class: 's-glance__count' }, h('b', { text: `${on} of ${secs.length}` }), ' sections showing'),
              on < secs.length
                ? h('p', { class: 's-glance__need' }, 'Waiting for: ', secs.filter((s) => !s.on).map((s) => s.name).join(', '), '.')
                : h('p', { class: 's-glance__need', text: 'Every section is showing.' }),
              h('a', { class: 's-btn s-btn--outline s-btn--small', href: link('locations', `#edit=0:${b.slug}`) }, icon('pencil'), `Edit ${b.name}`)
            );
          })
        )
      )
    : null;

  /* 3. things to do, grouped */
  const people = ['leadPastors', 'foundingPastors', 'elders', 'executivePastors'].flatMap((k) => d.people?.[k] ?? []);
  const unapproved = people.filter((/** @type {any} */ p) => !p.approved && !p.sample).length;
  const storiesWaiting = (d.stories?.stories ?? []).filter((/** @type {any} */ s) => !s.approved && !s.sample).length;
  const noPermission = (d.stories?.stories ?? []).filter((/** @type {any} */ s) => !s.sample && !s.permission?.given).length;
  const photosNoConsent = Object.entries(d.studio?.media ?? {}).filter(([, c]) => !(/** @type {any} */ (c).permission)).length;
  const soon = Date.now() + 14 * 864e5;
  const events = (d.events?.events ?? []).filter((/** @type {any} */ e) => {
    const t = Date.parse(e.start);
    return t >= Date.now() - 864e5 && t <= soon && (u?.role !== 'branch' || e.branch === u.branch || e.branch === 'all');
  });
  const scheduled = [...(d.announcements?.announcements ?? []), ...(d.posts?.posts ?? [])].filter((/** @type {any} */ p) => p.publishAt && Date.parse(p.publishAt) > Date.now());
  const emptyActions = (d.pillars?.pillars ?? []).flatMap((/** @type {any} */ p) => p.actions ?? []).filter((/** @type {any} */ a) => !a.href).length;
  const pending = countPending(Object.fromEntries(Object.entries(d).filter(([k]) => k !== 'studio')));

  /** @typedef {{ show: boolean, icon: string, text: string, why: string, action: string, href: string | null }} Todo */
  /** @type {[string, string, Todo[]][]} */
  const groups = [
    [
      'To approve',
      'Nothing goes on the website about a person or their story until it’s approved.',
      [
        { show: can('people') && unapproved > 0, icon: 'user-round', text: `${unapproved} ${unapproved === 1 ? 'person' : 'people'} waiting for approval`, why: 'Their card stays off the website until a church editor switches "Approved" on.', action: 'Review people', href: link('people') },
        { show: can('stories') && storiesWaiting > 0, icon: 'book-open', text: `${storiesWaiting} ${storiesWaiting === 1 ? 'story' : 'stories'} waiting for approval`, why: 'Approved stories appear on Stories & Socials.', action: 'Review stories', href: link('stories') },
        { show: can('stories') && noPermission > 0, icon: 'shield', text: `${noPermission} ${noPermission === 1 ? 'story has' : 'stories have'} no permission recorded`, why: 'We never publish a story without the person’s permission.', action: 'Record permission', href: link('stories') },
        { show: can('media') && photosNoConsent > 0, icon: 'images', text: `${photosNoConsent} photo${photosNoConsent === 1 ? '' : 's'} without permission`, why: 'Everyone in a photo must agree before it is used.', action: 'Open Photos & media', href: link('media') },
      ],
    ],
    [
      'To fill in',
      'Gaps the website is waiting for.',
      [
        { show: can('pillars') && emptyActions > 0, icon: 'circle-dot', text: `${emptyActions} pillar button${emptyActions === 1 ? ' has' : 's have'} no link yet`, why: 'They show greyed out on Our Pillars until they get a ChurchTrac or YouVersion link.', action: 'Add the links', href: link('pillars') },
        { show: can('settings') && pending > 0, icon: 'triangle-alert', text: `${pending} words or details still marked "to confirm"`, why: 'Look for the yellow "Still to confirm" labels on each screen.', action: '', href: null },
      ],
    ],
    [
      'Coming up',
      'The next two weeks.',
      [
        { show: can('events'), icon: 'calendar-days', text: events.length ? `${events.length} event${events.length === 1 ? '' : 's'} in the next 14 days` : 'No events in the next 14 days', why: events.length ? events.slice(0, 3).map((/** @type {any} */ e) => e.title).join(' · ') : 'Add events by hand, or import a whole term from Excel.', action: events.length ? 'See events' : 'Add events', href: link('events') },
        { show: can('posts') && scheduled.length > 0, icon: 'megaphone', text: `${scheduled.length} post${scheduled.length === 1 ? '' : 's'} scheduled`, why: 'They publish themselves on the chosen date (in the finished Studio).', action: 'See posts', href: link('posts') },
      ],
    ],
  ];

  const todo = h(
    'section',
    { class: 's-card' },
    h('h2', { class: 's-h2', text: 'Things to do' }),
    groups.map(([title, intro, items]) => {
      const shown = items.filter((t) => t.show);
      return h(
        'div',
        { class: 's-todo' },
        h('h3', { class: 's-h3', text: title }),
        h('p', { class: 's-field__help', text: intro }),
        shown.length
          ? h(
              'ul',
              { class: 's-attn', role: 'list' },
              shown.map((t) =>
                h(
                  'li',
                  { class: 's-attn__item' },
                  icon(t.icon),
                  h('span', { class: 's-attn__text' }, h('b', { text: t.text }), h('span', { text: t.why })),
                  t.href ? h('a', { class: 's-btn s-btn--outline s-btn--small', href: t.href }, t.action, icon('chevron-right')) : null
                )
              )
            )
          : h('p', { class: 's-todo__done' }, icon('circle-check'), 'All done here.')
      );
    })
  );

  /* 4. quick actions + recent changes */
  const quick = [
    ['posts', 'megaphone', 'Post an announcement', 'Shows on Home and the location pages'],
    ['events', 'calendar-days', 'Add an event', 'Or import a term from Excel'],
    ['locations', 'radio', 'Go live on Sunday', 'Open your location, then "We’re live"'],
    ['people', 'user-round', 'Approve people', 'Pastors, elders and their stories'],
  ].filter(([id]) => can(id));
  const recent = store.history().slice(0, 6);

  page.root.append(
    how,
    h(
      'div',
      { class: 's-dash' },
      h('div', { class: 's-dash__main' }, glance, todo),
      h(
        'div',
        { class: 's-dash__side' },
        h(
          'section',
          { class: 's-card' },
          h('h2', { class: 's-h2', text: 'Quick actions' }),
          h('ul', { class: 's-quick', role: 'list' }, quick.map(([id, ic, label, sub]) => h('li', {}, h('a', { class: 's-quick__btn', href: link(id) }, icon(ic), h('span', {}, h('b', { text: label }), h('span', { text: sub }))))))
        ),
        h(
          'section',
          { class: 's-card' },
          h('h2', { class: 's-h2', text: 'Recent changes' }),
          recent.length
            ? h(
                'ul',
                { class: 's-recent', role: 'list' },
                recent.map((r) => h('li', {}, h('a', { href: link(r.screen) }, screenById(r.screen)?.title ?? r.label), h('span', { text: ` saved by ${r.by}, ${when(r.at)}` })))
              )
            : h('p', { class: 's-field__help', text: 'Nothing saved on this device yet. Each time you save, it is listed here.' }),
          recent.length ? h('a', { class: 's-link', href: link('history-log') }, 'See every change', icon('chevron-right')) : null
        )
      )
    )
  );
}
