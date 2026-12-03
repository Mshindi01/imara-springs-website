// @ts-check
/**
 * Sketches of the public pages for the Studio's live previews (preview.js). Each one is a
 * small drawing of the real page, filled from the draft. Parts name the field keys they
 * show (data-part); sections that would be hidden on the website are drawn striped with
 * the reason, so editors see the "a section shows only once it has content" rule at work.
 * Visual aid only (aria-hidden): the forms are the accessible editors.
 */
import * as store from './store.js';
import { h } from './dom.js';
import { isPending, optionLabel, optionsFrom } from './form.js';
import { describe, youtubeId } from './media.js';

/* ───────────── drawing helpers ───────────── */

const known = (/** @type {any} */ v) => (typeof v === 'string' ? v.trim() !== '' && !isPending(v) : v != null && v !== false);
const cut = (/** @type {any} */ v, n = 80) => {
  const s = String(v ?? '').replace(/<[^>]*>/g, '').trim();
  return s.length > n ? `${s.slice(0, n)}…` : s;
};

/** A part showing text. @param {string} keys @param {string} cls @param {any} text @param {number} [n] */
const P = (keys, cls, text, n = 80) => (text != null && text !== '' ? h('span', { class: `mp__${cls}`, 'data-part': keys, text: cut(text, n) }) : null);
/** A button. @param {string} keys @param {any} label @param {{ main?: boolean, blank?: boolean }} [o] */
const pill = (keys, label, o = {}) => (label ? h('span', { class: ['mp__pill', o.main && 'mp__pill--main', o.blank && 'mp__pill--blank'], 'data-part': keys, text: cut(label, 26) }) : null);
/** A photo or video slot. @param {string} keys @param {any} value @param {string} [label] */
const media = (keys, value, label) => {
  const d = describe(value);
  return h('span', { class: ['mp__pic', !value && 'mp__pic--none'], 'data-part': keys, text: !value ? 'No picture yet' : d.kind === 'youtube' ? '▶ Video' : label ?? 'Photo' });
};
/** A row of things. @param {string | null} keys @param {...any} kids */
const row = (keys, ...kids) => h('span', { class: 'mp__row', 'data-part': keys }, kids);
/** A small list. @param {string} keys @param {any[]} items @param {boolean} [numbered] */
const list = (keys, items, numbered) => (items.length ? h(numbered ? 'ol' : 'ul', { class: 'mp__list', 'data-part': keys }, items.map((t) => h('li', { text: cut(t, 60) }))) : null);
/** A small chip (location, ministry…). @param {string} keys @param {any} text */
const chip = (keys, text) => (text ? h('span', { class: 'mp__chip', 'data-part': keys, text: cut(text, 24) }) : null);

/**
 * A section of the sketch. Hidden sections are striped and say why.
 * @param {string} label @param {{ cls?: string, hidden?: string | false, part?: string }} o @param {...any} kids
 */
const sec = (label, o, ...kids) =>
  h(
    'div',
    { class: ['mp__sec', o.cls, o.hidden && 'is-hidden'], 'data-part': o.hidden ? o.part ?? null : null },
    h('span', { class: 'mp__tag', text: o.hidden ? `${label} · hidden: ${o.hidden}` : label }),
    o.hidden ? null : h('span', { class: 'mp__body' }, kids)
  );

/** The browser frame. @param {string} address @param {...any} secs */
const frame = (address, ...secs) => h('div', { class: 'mp', 'aria-hidden': 'true' }, h('div', { class: 'mp__chrome' }, h('i'), h('i'), h('i'), h('span', { text: address })), h('div', { class: 'mp__page' }, secs));

/** Article blocks. @param {string} keys @param {any[]} blocks */
const blocks = (keys, blocks) =>
  h(
    'span',
    { class: 'mp__blocks', 'data-part': keys },
    (blocks ?? []).length
      ? blocks.map((/** @type {any} */ b) =>
          b.type === 'image' ? h('span', { class: 'mp__pic', text: cut(b.caption || 'Photo', 30) }) : b.type === 'youtube' ? h('span', { class: 'mp__pic', text: '▶ Video' }) : b.type === 'quote' ? h('span', { class: 'mp__quote', text: `“${cut(b.text, 60)}”` }) : h('span', { class: 'mp__text', text: cut(b.text, 90) })
        )
      : h('span', { class: 'mp__text', text: 'No story yet.' })
  );

/** Where a ministry runs: 'all', or the location slugs (ministries.json "branches"; older entries "branch"). @param {any} m */
export function ministryPlaces(m) {
  const all = optionsFrom('branches').map((o) => o.value);
  const list = Array.isArray(m.branches) ? m.branches : m.branch && m.branch !== 'all' ? [m.branch] : [];
  const chosen = all.filter((s) => list.includes(s));
  return !chosen.length || chosen.length === all.length ? 'all' : chosen;
}
const branchName = (/** @type {string} */ slug) => (slug === 'all' ? 'All locations' : optionsFrom('branches').find((o) => o.value === slug)?.label ?? slug);
const date = (/** @type {any} */ v, /** @type {boolean} */ time = false) => {
  if (!known(v)) return '';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString('en-KE', { day: 'numeric', month: 'short', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) });
};

/* ───────────── collection items ───────────── */

/** A location's page. @param {any} b */
function location(b) {
  const d = store.data();
  const visible = (/** @type {any} */ p) => p.approved || p.sample;
  const leads = (d.people?.leadPastors ?? []).filter((/** @type {any} */ p) => visible(p) && p.serves?.includes(b.slug));
  const execs = (d.people?.executivePastors ?? []).filter((/** @type {any} */ p) => visible(p) && p.branch === b.slug);
  const services = (b.services ?? []).filter((/** @type {any} */ s) => known(s.time));
  const sermons = (b.youtube?.latest ?? []).filter((/** @type {any} */ v) => v?.id);
  const socials = (b.social ?? []).filter((/** @type {any} */ s) => known(s.url));
  const announcements = (d.announcements?.announcements ?? []).filter((/** @type {any} */ a) => a.branch === b.slug || a.branch === 'all');
  const ministries = (d.ministries?.ministries ?? []).filter((/** @type {any} */ m) => { const at = ministryPlaces(m); return at === 'all' || at.includes(b.slug); });
  const mapKnown = [b.venue?.address, b.venue?.mapQuery, b.venue?.directionsUrl].some(known);
  const live = youtubeId(b.live?.url);
  return frame(
    `/locations/${b.slug}/`,
    sec(
      'Top of the page',
      { cls: 'mp__sec--hero' },
      P('area', 'eyebrow', known(b.area) ? `Imara Springs Life Chapel · ${b.area}` : 'Imara Springs Life Chapel'),
      P('name', 'title', b.name),
      P('welcome', 'text', known(b.welcome) ? b.welcome : 'A short welcome (still to write)'),
      row(null, services.length ? pill('services', `${services.length} service time${services.length === 1 ? '' : 's'}`) : null, known(b.phone) ? pill('phone', `☎ ${b.phone}`) : null, known(b.give?.paybill) ? pill('give.paybill', 'Give', { main: true }) : null)
    ),
    live ? sec('Join us live', { cls: 'mp__sec--live' }, P('live', 'title', `● LIVE · ${b.live.title || b.name}`)) : sec('Live player', { hidden: 'shows only while you’re live', part: 'live' }),
    mapKnown ? sec('Find us', {}, P('venue.name', 'title', known(b.venue?.name) ? b.venue.name : 'Venue'), P('venue.address', 'text', b.venue?.address), h('span', { class: 'mp__pic', 'data-part': 'venue.mapQuery venue.directionsUrl', text: 'Map (opens on a tap)' }), services.length ? list('services', services.map((/** @type {any} */ s) => `${s.day} · ${s.time}${known(s.name) ? ` · ${s.name}` : ''}`)) : null) : sec('Find us', { hidden: 'add the address or a map link', part: 'venue.name venue.address venue.mapQuery venue.directionsUrl' }),
    leads.length + execs.length + (b.teams ?? []).length
      ? sec('Your pastors', {}, row(null, [...leads, ...execs].map((p) => chip('', p.name))), h('span', { class: 'mp__cards', 'data-part': 'teams' }, (b.teams ?? []).map((/** @type {any} */ t) => h('i', { title: t.name }))), list('teams', (b.teams ?? []).map((/** @type {any} */ t) => `${t.name}: ${(t.members ?? []).length} people`)))
      : sec('Your pastors', { hidden: 'until a pastor is approved or a team is added', part: 'teams' }),
    sermons.length ? sec('Sermons', {}, h('span', { class: 'mp__cards', 'data-part': 'youtube.latest' }, sermons.slice(0, 3).map(() => h('i', { class: 'is-video' }))), list('youtube.latest', sermons.map((/** @type {any} */ s) => s.title || 'Sermon')), known(b.youtube?.channelUrl) ? h('span', { class: 'mp__link', 'data-part': 'youtube.channelUrl', text: 'More on YouTube →' }) : null) : sec('Sermons', { hidden: 'add a sermon', part: 'youtube.latest youtube.channelUrl' }),
    announcements.length ? sec(`Happening at ${b.name}`, {}, h('span', { class: 'mp__cards' }, announcements.slice(0, 3).map(() => h('i')))) : sec('Happening', { hidden: 'no announcements yet' }),
    ministries.length ? sec('Ministries', {}, row(null, ministries.slice(0, 4).map((/** @type {any} */ m) => chip('', m.name)))) : sec('Ministries', { hidden: 'none meet here yet' }),
    known(b.give?.paybill) || known(b.give?.writeup) ? sec(`Give to ${b.name}`, { cls: 'mp__sec--soft' }, P('give.writeup', 'text', b.give?.writeup), P('give.paybill', 'title', known(b.give?.paybill) ? `M-Pesa Paybill ${b.give.paybill}` : '')) : sec('Give', { hidden: 'add the paybill', part: 'give.paybill give.writeup' }),
    socials.length ? sec(`Follow ${b.name}`, {}, row('social', socials.map((/** @type {any} */ s) => chip('social', optionLabel({ optionsFrom: '', options: [{ value: 'youtube', label: 'YouTube' }, { value: 'facebook', label: 'Facebook' }, { value: 'instagram', label: 'Instagram' }, { value: 'tiktok', label: 'TikTok' }, { value: 'x', label: 'X' }] }, s.platform))))) : sec('Follow', { hidden: 'add a real account', part: 'social' }),
    sec('Its card on the Locations page', { cls: 'mp__sec--aside' }, media('image', b.image), P('name', 'title', b.name), P('area phone', 'text', [known(b.area) ? b.area : '', known(b.phone) ? b.phone : ''].filter(Boolean).join(' · ')))
  );
}

/** A pillar on Our Pillars. @param {any} p */
function pillar(p) {
  const all = store.get('pillars.pillars') ?? [];
  const steps = (p.steps ?? []).map((/** @type {any} */ s) => s.title);
  return frame(
    '/pillars/',
    sec(
      'The circle',
      {},
      h('span', { class: 'mp__circle mp__circle--ring', 'data-part': 'name' }, all.map((/** @type {any} */ x) => h('i', { class: x === p ? 'is-current' : null }))),
      P('name', 'wordmark', String(p.name ?? '').toUpperCase()),
      P('subtitle', 'text', p.subtitle)
    ),
    sec(
      'The panel beside the circle',
      {},
      P('name', 'wordmark', String(p.name ?? '').toUpperCase()),
      P('subtitle', 'eyebrow', p.subtitle),
      P('commitment.tag', 'script', p.commitment?.tag),
      P('commitment.text', 'text', p.commitment?.text),
      P('summary', 'lead', p.summary),
      list('body', (p.body ?? []).filter(known)),
      steps.length ? list('steps stepsNumbered', steps, p.stepsNumbered) : null,
      known(p.scripture?.text) || known(p.scripture?.reference) ? h('span', { class: 'mp__quote', 'data-part': 'scripture.text scripture.reference' }, cut(known(p.scripture?.text) ? `“${p.scripture.text}”` : '', 70), h('b', { text: ` ${p.scripture?.reference ?? ''}` })) : null,
      row('actions', (p.actions ?? []).map((/** @type {any} */ a, /** @type {number} */ i) => pill('actions', a.label, { main: i === 0 && Boolean(a.href), blank: !a.href }))),
      (p.actions ?? []).some((/** @type {any} */ a) => !a.href) ? h('span', { class: 'mp__note', 'data-part': 'actions', text: 'Dashed = no link yet (shows greyed out)' }) : null
    ),
    (p.ways ?? []).length ? sec('Ways to take a next step', {}, h('span', { class: 'mp__cards', 'data-part': 'ways' }, p.ways.map((/** @type {any} */ w) => h('i', { title: w.title }))), list('ways', p.ways.map((/** @type {any} */ w) => w.title))) : sec('Ways to take a next step', { hidden: 'add a way', part: 'ways' })
  );
}

/** A milestone on the history timeline. @param {any} m */
function milestone(m) {
  const ms = store.get('about.history.milestones') ?? [];
  const names = store.get('about.history.lineages') ?? {};
  const lane = (/** @type {string} */ k) =>
    h(
      'span',
      { class: `mp__lane${m.lineage === k ? ' is-current' : ''}`, 'data-part': m.lineage === k ? 'lineage' : null },
      h('b', { text: names[k]?.short ?? k }),
      ms.filter((/** @type {any} */ x) => (x.lineage ?? 'merged') === k).map((/** @type {any} */ x) => h('span', { class: x === m ? 'mp__dot is-current' : 'mp__dot', 'data-part': x === m ? 'title year' : null, text: `${known(x.year) ? x.year : '?'} ${cut(x.title, 22)}` }))
    );
  return frame(
    '/about/#history',
    sec('Our history: the "Y"', {}, h('span', { class: 'mp__y' }, h('span', { class: 'mp__y-top' }, lane('lifespring'), lane('imara')), lane('merged'))),
    sec('This milestone, opened', { cls: 'mp__sec--soft' }, media('image', m.image), P('year', 'eyebrow', m.year), P('title', 'title', m.title), P('lineage', 'eyebrow', names[m.lineage]?.name), P('summary', 'text', m.summary), list('body', (m.body ?? []).filter(known)))
  );
}

/** An announcement (card + the modal it opens) or a ministry update (card + its page). @param {any} a @param {string} group */
function post(a, group) {
  const isUpdate = group === 'posts.posts';
  const summary = isUpdate ? a.text : a.summary;
  const scheduled = a.publishAt && Date.parse(a.publishAt) > Date.now();
  return frame(
    isUpdate ? `/news/${a.slug || '…'}/` : '/ (Home) and location pages',
    sec(
      isUpdate ? 'Its card on Ministries and the location page' : 'Its card on Home and the location pages',
      {},
      scheduled ? h('span', { class: 'mp__note', 'data-part': 'publishAt', text: `Appears on ${date(a.publishAt, true)}` }) : null,
      media('media', a.media),
      row(null, P('date', 'eyebrow', date(a.date)), chip('branch', branchName(a.branch)), a.ministry ? chip('ministry', optionLabel({ optionsFrom: 'ministries' }, a.ministry)) : null, a.featured ? chip('featured', '★ Featured') : null),
      P('title', 'title', a.title || 'Title'),
      P(isUpdate ? 'text' : 'summary', 'text', summary),
      isUpdate ? h('span', { class: 'mp__link', 'data-part': 'title', text: 'Read more →' }) : null
    ),
    sec(isUpdate ? 'Its own page' : 'Opens as a pop-up', { cls: 'mp__sec--soft' }, P('title', 'title', a.title), blocks('body', a.body), isUpdate && (a.photos ?? []).length ? h('span', { class: 'mp__cards', 'data-part': 'photos' }, a.photos.map(() => h('i'))) : null)
  );
}

/** An event in the calendar. @param {any} e */
function event(e) {
  const d = known(e.start) ? new Date(e.start) : null;
  return frame(
    '/events/ (and Home when featured)',
    sec(
      'Its card in the calendar',
      {},
      h(
        'span',
        { class: 'mp__event' },
        h('span', { class: 'mp__date', 'data-part': 'start' }, h('b', { text: d && !Number.isNaN(d.getTime()) ? String(d.getDate()) : '?' }), d && !Number.isNaN(d.getTime()) ? d.toLocaleString('en-KE', { month: 'short' }) : ''),
        h('span', { class: 'mp__body' }, P('title', 'title', e.title || 'Event name'), P('start end', 'eyebrow', [date(e.start, true), known(e.end) ? `to ${new Date(e.end).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}` : ''].filter(Boolean).join(' ')), P('venue', 'text', e.venue), row(null, chip('branch', branchName(e.branch)), e.ministry ? chip('ministry', optionLabel({ optionsFrom: 'ministryKinds' }, e.ministry)) : null, chip('type', optionLabel({ options: [{ value: 'church', label: 'Whole church' }, { value: 'branch', label: 'Location' }, { value: 'ministry', label: 'Ministry' }] }, e.type))))
      ),
      P('summary', 'text', e.summary),
      known(e.media) ? media('media', e.media) : null
    ),
    e.featured ? sec('Featured on Home', { cls: 'mp__sec--soft' }, P('featured', 'text', 'This event also shows on the home page.')) : sec('Featured on Home', { hidden: 'switch on "Feature it"', part: 'featured' })
  );
}

/** A ministry card. @param {any} m */
function ministry(m) {
  const updates = (store.data().posts?.posts ?? []).filter((/** @type {any} */ p) => p.ministry === m.slug);
  const at = ministryPlaces(m);
  return frame(
    `/ministries/${at === 'all' ? ' and every location page' : at.map((x) => ` · /locations/${x}/`).join('')}`,
    sec('Its card', {}, media('image', m.image), P('name', 'title', m.name), P('forWho', 'eyebrow', m.forWho), P('summary', 'text', m.summary), row('branches', (at === 'all' ? ['all'] : at).map((x) => chip('branches', branchName(x)))), m.featured ? chip('featured', 'Shown first') : null),
    updates.length ? sec('Its updates', { cls: 'mp__sec--soft' }, list('', updates.map((/** @type {any} */ p) => p.title))) : sec('Its updates', { hidden: 'no updates posted yet' }),
  );
}

/** A person's card + full story. @param {any} p @param {string} group */
function person(p, group) {
  const shown = p.approved || p.sample;
  return frame(
    group === 'people.executivePastors' ? `/about/our-people/ and /locations/${p.branch}/` : '/about/our-people/',
    shown ? null : sec('Not on the website yet', { cls: 'mp__sec--warn' }, P('approved', 'text', 'Waiting for approval: the card stays hidden until a church editor switches "Approved" on.')),
    sec('Their card', {}, h('span', { class: ['mp__pic', 'mp__pic--portrait', !p.photo && 'mp__pic--none'], 'data-part': 'photo', text: p.photo ? 'Photo' : 'No photo yet' }), P('name', 'title', p.name), P('title', 'eyebrow', p.title), P('word', 'text', p.word), group === 'people.leadPastors' && (p.serves ?? []).length ? row('serves', p.serves.map((/** @type {string} */ s) => chip('serves', branchName(s)))) : null, group === 'people.executivePastors' ? chip('branch', branchName(p.branch)) : null),
    known(p.bio) ? sec('Their full story (opens from the card)', { cls: 'mp__sec--soft' }, P('name', 'title', p.name), P('spouse', 'eyebrow', known(p.spouse) ? `With ${p.spouse}` : ''), P('bio', 'text', p.bio, 160)) : sec('Full story', { hidden: 'add their story', part: 'bio' })
  );
}

/** A story card + page. @param {any} s */
function story(s) {
  const ok = s.approved || s.sample;
  return frame(
    `/stories/${s.slug || '…'}/`,
    !s.permission?.given && !s.sample ? sec('Permission', { cls: 'mp__sec--warn' }, P('permission.given permission.by permission.date', 'text', 'No permission recorded: this story can’t go live.')) : null,
    ok ? null : sec('Not on the website yet', { cls: 'mp__sec--warn' }, P('approved', 'text', 'Waiting for approval.')),
    sec(s.featured ? 'In the carousel on Stories & Socials' : 'Its card on Stories & Socials', {}, media('media', s.media), row(null, chip('branch', branchName(s.branch)), s.featured ? chip('featured', '★ Featured') : null), P('title', 'title', s.title || 'Title'), P('summary', 'text', s.summary), P('date', 'eyebrow', date(s.date))),
    sec('Its own page', { cls: 'mp__sec--soft' }, P('title', 'title', s.title), blocks('body', s.body), (s.photos ?? []).length ? h('span', { class: 'mp__cards', 'data-part': 'photos' }, s.photos.map(() => h('i'))) : null)
  );
}

/** A document in Resources. @param {any} r */
function resource(r) {
  return frame(
    '/about/resources/',
    sec('In the list of documents', {}, row(null, chip('category', r.category), chip('', r.type ?? 'PDF')), P('title', 'title', r.title || 'Title'), P('summary', 'text', r.summary), r.file ? pill('file', 'Download', { main: true }) : h('span', { class: 'mp__note', 'data-part': 'file', text: 'No file yet: the download button is hidden' }))
  );
}

/** @type {Record<string, (item: any, group: string) => HTMLElement>} */
export const ITEM_SKETCHES = { locations: location, pillars: pillar, history: milestone, posts: post, events: event, ministries: ministry, people: person, stories: story, resources: resource };

/* ───────────── form screens ───────────── */

/** /about/ @param {string | null} focus */
function aboutPage(focus) {
  const a = store.get('about') ?? {};
  void focus;
  return frame(
    '/about/',
    sec('Top of the page', { cls: 'mp__sec--hero' }, P('about.hero|title', 'title', a.hero?.title), P('about.hero|lead', 'text', a.hero?.lead)),
    sec('Who we are', {}, P('about.vision|who', 'text', a.vision?.who, 120), h('span', { class: 'mp__card', 'data-part': 'about.vision|call' }, h('b', { text: 'Our rallying call' }), cut(a.vision?.call, 90)), h('span', { class: 'mp__cards mp__cards--labels', 'data-part': 'about.vision|values' }, (a.vision?.values ?? []).map((/** @type {any} */ v) => h('i', { text: cut(v.title, 18) }))), P('about.vision|goal', 'band', a.vision?.goal)),
    (a.faith?.summary ?? []).length ? sec('Statement of Faith', {}, list('about.faith|summary', a.faith.summary), a.faith.resource ? pill('about.faith|resource', 'Read the full statement') : null) : sec('Statement of Faith', { hidden: 'add a point', part: 'about.faith|summary about.faith|resource' })
  );
}

/** /give/ @param {string | null} focus */
function givePage(focus) {
  const g = store.get('give') ?? {};
  const branches = store.get('locations.branches') ?? [];
  const m = focus?.match(/^locations\.branches\.(\d+)\|/);
  const pick = m ? Number(m[1]) : 0;
  const b = branches[pick];
  const steps = (g.mpesa?.steps ?? []).map((/** @type {string} */ s) => s.replace('{paybill}', b?.give?.paybill ?? '…'));
  return frame(
    '/give/',
    sec(
      'Ways to give: choose a location',
      {},
      row(null, branches.map((/** @type {any} */ x, /** @type {number} */ i) => h('span', { class: ['mp__chip', i === pick && 'is-on'], 'data-part': `locations.branches.${i}|give.paybill`, text: x.name }))),
      h('span', { class: 'mp__card' }, h('b', { 'data-part': `locations.branches.${pick}|give.paybill`, text: `M-Pesa Paybill ${b?.give?.paybill || '(none)'}` }), h('span', { 'data-part': 'give.mpesa|account', text: `Account: ${cut(g.mpesa?.account, 50)}` })),
      P('give.mpesa|accountHelp', 'text', g.mpesa?.accountHelp),
      list('give.mpesa|steps', steps, true)
    ),
    sec(g.cheque?.title ?? 'By cheque or bank transfer', { cls: 'mp__sec--soft' }, P('give.cheque|payee', 'text', `Payable to: ${g.cheque?.payee ?? ''}`), P('give.cheque|bank', 'text', `Bank: ${g.cheque?.bank ?? ''}`), P('give.cheque|account', 'text', `Account: ${g.cheque?.account ?? ''}`)),
    sec('Why we give', {}, P('give.why|body', 'text', g.why?.body, 120), h('span', { class: 'mp__quote', 'data-part': 'give.why|verse.text give.why|verse.reference' }, cut(g.why?.verse?.text, 50), h('b', { text: ` ${g.why?.verse?.reference ?? ''}` }))),
    (g.faq ?? []).length ? sec('Questions about giving', {}, list('give|faq', g.faq.map((/** @type {any} */ q) => q.question))) : null
  );
}

/** Settings: where these show. @param {string | null} focus */
function settingsPage(focus) {
  const site = store.get('site') ?? {};
  const c = store.get('cookies') ?? {};
  void focus;
  return frame(
    'across the website',
    sec('I’m New page', {}, P('', 'title', 'Say hello'), pill('site|connectCardUrl', 'Fill in the connect card', { main: true, blank: !known(site.connectCardUrl) })),
    sec('"I’d like to serve" (Home, Ministries)', {}, pill('site|connectCardUrl', 'I’d like to serve', { blank: !known(site.connectCardUrl) }), h('span', { class: 'mp__note', 'data-part': 'site|connectCardUrl', text: 'Opens the same ChurchTrac link' })),
    sec('The cookie question (first visit)', { cls: 'mp__sec--soft' }, P('cookies|settings.categories', 'title', c.prompt?.title ?? 'Cookies'), list('cookies|settings.categories', (c.settings?.categories ?? []).map((/** @type {any} */ x) => x.title)), row(null, pill('cookies|version', `Version ${c.version ?? 1}`), P('cookies|updated', 'eyebrow', `Policy updated ${date(c.updated)}`))),
    sec('Search engines', { cls: site.allowIndexing ? '' : 'mp__sec--warn' }, P('site|allowIndexing', 'text', site.allowIndexing ? 'Google can find the website.' : 'Hidden from Google until launch.'), P('site|showSampleLabels', 'text', site.showSampleLabels ? '"Sample" labels show on example content.' : 'No "Sample" labels.'))
  );
}

/** /im-new/ @param {string | null} focus */
function imNewPage(focus) {
  const n = store.get('imnew') ?? {};
  const slides = n.firstSunday?.slides ?? [];
  void focus;
  return frame(
    '/im-new/',
    sec(
      'The welcome',
      { cls: 'mp__sec--soft' },
      h('span', { class: 'mp__event' }, h('span', { class: ['mp__pic', 'mp__pic--round', !n.hero?.image && 'mp__pic--none'], 'data-part': 'imnew.hero|image', text: n.hero?.image ? 'Photo' : 'No photo' }), h('span', { class: 'mp__body' }, P('imnew.hero|eyebrow', 'eyebrow', n.hero?.eyebrow), P('imnew.hero|title', 'title', n.hero?.title))),
      P('imnew.hero|welcome', 'text', n.hero?.welcome, 140),
      P('imnew.hero|signature', 'script', n.hero?.signature)
    ),
    slides.length
      ? sec(
          n.firstSunday?.title ?? 'What to expect',
          {},
          P('imnew.firstSunday|title', 'title', n.firstSunday?.title),
          h(
            'span',
            { class: 'mp__slides', 'data-part': 'imnew.firstSunday|slides' },
            slides.map((/** @type {any} */ s) => h('span', { class: 'mp__card' }, h('b', { text: cut(s.eyebrow, 20) }), cut(s.title, 40), s.button ? h('span', { class: 'mp__pill mp__pill--main', text: cut(s.button, 20) }) : null))
          )
        )
      : sec('What to expect', { hidden: 'add a slide', part: 'imnew.firstSunday|slides imnew.firstSunday|title' }),
    sec(
      n.connect?.title ?? 'Say hello',
      {},
      P('imnew.connect|title', 'title', n.connect?.title),
      h('span', { class: 'mp__card' }, h('b', { 'data-part': 'imnew.connect|card.title', text: cut(n.connect?.card?.title, 40) }), h('span', { 'data-part': 'imnew.connect|card.text', text: cut(n.connect?.card?.text, 90) })),
      pill('imnew.connect|card.button', n.connect?.card?.button, { main: true }),
      P('imnew.connect|card.note', 'note', n.connect?.card?.note)
    ),
    sec('Find your nearest location', {}, P('imnew.locations|title', 'title', n.locations?.title), P('imnew.locations|text', 'text', n.locations?.text), h('span', { class: 'mp__cards' }, (store.get('locations.branches') ?? []).map(() => h('i'))))
  );
}

/** /sermons/ @param {string | null} focus */
function sermonsPage(focus) {
  const s = store.get('sermons') ?? {};
  const branches = store.get('locations.branches') ?? [];
  const live = branches.filter((/** @type {any} */ b) => youtubeId(b.live?.url));
  const forced = focus?.startsWith('sermons.live|');
  void focus;
  return frame(
    '/sermons/',
    live.length || forced
      ? sec(live.length ? 'Join us live (showing now)' : 'Join us live (shows only while a location is live)', { cls: 'mp__sec--live' }, P('sermons.live|eyebrow', 'eyebrow', s.live?.eyebrow), P('sermons.live|title', 'title', s.live?.title), P('sermons.live|text', 'text', s.live?.text))
      : sec('Join us live', { hidden: 'shows only while a location is live', part: 'sermons.live|eyebrow sermons.live|title sermons.live|text' }),
    sec(
      'Top of the page',
      { cls: 'mp__sec--hero' },
      P('sermons|eyebrow', 'eyebrow', s.eyebrow),
      P('sermons|title', 'title', s.title),
      P('sermons|text', 'text', s.text)
    ),
    sec(
      'A card for each location',
      {},
      h(
        'span',
        { class: 'mp__cards mp__cards--labels' },
        branches.map((/** @type {any} */ b) => h('i', { text: cut(b.name, 14) }))
      ),
      row(null, branches.slice(0, 2).map(() => pill('sermons|cardMore', s.cardMore)))
    )
  );
}

/** /privacy/ @param {string | null} focus */
function privacyPage(focus) {
  const p = store.get('privacy') ?? {};
  void focus;
  return frame(
    '/privacy/',
    sec('Top of the page', { cls: 'mp__sec--hero' }, P('privacy.hero|title', 'title', p.hero?.title), P('privacy.hero|lead', 'text', p.hero?.lead), P('privacy|updated', 'eyebrow', p.updated ? `Updated ${date(p.updated)}` : '')),
    sec('The promises', {}, list('privacy|points', (p.points ?? []).map((/** @type {any} */ x) => x.title))),
    sec('Questions about your data', { cls: 'mp__sec--soft' }, P('privacy|contact', 'text', known(p.contact) ? p.contact : 'Who to contact (still to confirm)'), p.policyResource ? pill('privacy|policyResource', 'Read the Data Protection Policy') : null)
  );
}

/** @type {Record<string, { title: string, draw: (focus: string | null) => HTMLElement }>} */
export const FORM_SKETCHES = {
  imnew: { title: 'The I’m New page', draw: imNewPage },
  sermons: { title: 'The Sermons page', draw: sermonsPage },
  privacy: { title: 'The Privacy page', draw: privacyPage },
  about: { title: 'The About page', draw: aboutPage },
  giving: { title: 'The Give page', draw: givePage },
  settings: { title: 'Where these show', draw: settingsPage },
};
