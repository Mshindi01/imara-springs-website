// @ts-check
/**
 * The Studio schema: every screen and every field, in one place.
 *
 * Used by:
 *  - the browser (assets/js/studio/*): the forms are drawn from these definitions;
 *  - the build (partials/studio-shell.mjs, templates/studio.mjs): the sidebar and one page per screen;
 *  - tools/build-studio-spec.mjs: docs/STUDIO_SPEC.md (the input for C2's database design).
 * Plain data only (no DOM), so Node can import it too.
 *
 * Field: { key, label, type, help?, required?, max?, options?, optionsFrom?, shows?, ratio?, fields?, of?, title? }
 *   key       dotted path inside the item / section object ("venue.name", "give.paybill")
 *   type      text · textarea · rich · number · date · datetime · select · switch · link · phone ·
 *             media · youtube · color · file · list · blocks · tags · live
 *   shows     where it appears on the public site (for the spec and the "what's showing" panel)
 *   list      { fields } for a list of objects, or { of: 'text' } for a list of plain lines;
 *             title = the field shown as each item's heading
 */

/** @typedef {'admin' | 'editor' | 'branch' | 'ministry' | 'approver'} Role */

/** @type {{ id: Role, label: string, text: string }[]} */
export const ROLES = [
  { id: 'admin', label: 'Admin', text: 'Everything, including users, roles and settings.' },
  { id: 'editor', label: 'Editor', text: 'All website content. Not users or settings.' },
  { id: 'branch', label: 'Branch editor', text: 'Only their own location: its page, its sermons, its events and updates.' },
  { id: 'ministry', label: 'Ministry editor', text: 'Updates and events for their ministry at their location.' },
  { id: 'approver', label: 'Approver', text: 'Approves people, photos and stories before they go live.' },
];

const ALL = /** @type {Role[]} */ (['admin', 'editor', 'branch', 'ministry', 'approver']);
const EDITORS = /** @type {Role[]} */ (['admin', 'editor']);

export const PLATFORMS = [
  { value: 'youtube', label: 'YouTube' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'x', label: 'X (Twitter)' },
];

/* ───────────── shared field groups ───────────── */

/** @type {any[]} */
const BLOCKS = [
  {
    key: 'body',
    label: 'The story',
    type: 'blocks',
    help: 'Add paragraphs, photos with a caption, a YouTube video or a pull quote. Move them up and down to change the order.',
    shows: 'The article page',
  },
];

const ctaButton = (/** @type {string} */ key, /** @type {string} */ label) => ({
  key,
  label,
  type: 'group',
  fields: [
    { key: 'label', label: 'Button words', type: 'text', max: 30 },
    { key: 'href', label: 'Button link', type: 'link' },
  ],
});

/* ───────────── the screens ───────────── */

/**
 * @typedef {object} Screen
 * @property {string} id
 * @property {string} title
 * @property {string} group      sidebar group
 * @property {string} icon       Lucide icon id in the sprite
 * @property {string} intro      one plain sentence at the top of the screen
 * @property {Role[]} roles      who sees it in the sidebar
 * @property {'form' | 'collection' | 'custom'} kind
 * @property {string[]} [files]  data files this screen edits (diff + preview)
 * @property {string} [preview]  the public page to open (collections: a pattern with {key})
 * @property {any[]} [sections]  form sections: { title, intro?, path?, fields, each? }
 * @property {any} [collection]  { groups: [{ path, label, add, template, sections? }], key, title, meta, sortable, fixed, search, filters, sections, aside }
 */

/** @type {Screen[]} */
export const SCREENS = [
  {
    id: 'signin',
    title: 'Sign in',
    group: '',
    icon: 'log-in',
    intro: 'This is a practice version of the Studio. Type any name and choose a role to see what that person would see.',
    roles: ALL,
    kind: 'custom',
  },
  {
    id: 'dashboard',
    title: 'Dashboard',
    group: 'Overview',
    icon: 'layout-dashboard',
    intro: 'What needs your attention, what changed recently, and quick ways to get going.',
    roles: ALL,
    kind: 'custom',
  },

  /* ── Website ── */
  {
    id: 'home',
    title: 'Home page',
    group: 'Website',
    icon: 'house',
    intro: 'Choose which sections show on the home page and in what order, and edit their words, photos and videos.',
    roles: EDITORS,
    kind: 'custom',
    files: ['home'],
    preview: '/',
  },
  {
    id: 'locations',
    title: 'Locations',
    group: 'Website',
    icon: 'map-pin',
    intro: 'Each location has its own page. Sections appear on the page only once they have something in them.',
    roles: ['admin', 'editor', 'branch'],
    kind: 'collection',
    files: ['locations'],
    preview: '/locations/{key}/',
    collection: {
      groups: [{ path: 'locations.branches', label: 'Our locations' }],
      key: 'slug',
      title: 'name',
      meta: ['area', 'phone'],
      fixed: true,
      sections: [
        {
          title: 'The basics',
          fields: [
            { key: 'name', label: 'Location name', type: 'text', required: true, max: 40, shows: 'Page title, menus, cards' },
            { key: 'area', label: 'Area or neighbourhood', type: 'text', max: 60, shows: 'Above the page title' },
            { key: 'welcome', label: 'Welcome words', type: 'textarea', max: 280, help: 'Two or three warm sentences from the location pastors.', shows: 'Under the page title' },
            { key: 'phone', label: 'Phone number', type: 'phone', help: 'A Kenyan number, e.g. 0724 270 769.', shows: '"Talk to us" on the page and the Locations list' },
            { key: 'image', label: 'Card photo', type: 'media', ratio: '4:3', shows: 'The location card on Locations and Home' },
          ],
        },
        {
          title: 'Sunday services',
          intro: 'Add each service. Times show on the page as soon as one is filled in.',
          fields: [
            {
              key: 'services',
              label: 'Services',
              type: 'list',
              add: 'Add a service',
              title: 'time',
              template: { day: 'Sunday', time: '', name: '' },
              fields: [
                { key: 'day', label: 'Day', type: 'select', options: ['Sunday', 'Saturday', 'Friday', 'Wednesday'].map((d) => ({ value: d, label: d })) },
                { key: 'time', label: 'Time', type: 'text', max: 20, help: 'e.g. 9:00 am' },
                { key: 'name', label: 'Service name', type: 'text', max: 40, help: 'e.g. Family service (optional)' },
              ],
              shows: 'Hero facts and the Find us section',
            },
          ],
        },
        {
          title: 'Where we meet',
          fields: [
            { key: 'venue.name', label: 'Venue name', type: 'text', max: 80 },
            { key: 'venue.address', label: 'Address', type: 'textarea', max: 200 },
            { key: 'venue.mapQuery', label: 'Map search words', type: 'text', help: 'What you would type into Google Maps to find the venue.' },
            { key: 'venue.directionsUrl', label: 'Directions link', type: 'link', help: 'A Google Maps link to the venue.' },
          ],
        },
        {
          title: 'We’re live',
          intro: 'When a service is streaming, paste its YouTube link and press Go live. The "Join us live" player appears on this page, Home and Sermons.',
          fields: [{ key: 'live', label: 'Live service', type: 'live', shows: 'Live player on the branch page, Home and Sermons' }],
        },
        {
          title: 'Sermons',
          intro: 'Paste a YouTube link: we fetch the picture and title. Add notes or slides to any sermon.',
          fields: [
            { key: 'youtube.channelUrl', label: 'YouTube channel link', type: 'link', shows: '"More on YouTube" button' },
            {
              key: 'youtube.latest',
              label: 'Latest sermons',
              type: 'list',
              add: 'Add a sermon',
              title: 'title',
              template: { id: '', title: '', date: '', resources: [] },
              fields: [
                { key: 'id', label: 'YouTube link', type: 'youtube', required: true, store: 'id' },
                { key: 'title', label: 'Sermon title', type: 'text', max: 90 },
                { key: 'date', label: 'Date preached', type: 'date' },
                {
                  key: 'resources',
                  label: 'Notes and slides',
                  type: 'list',
                  add: 'Add a resource',
                  title: 'title',
                  template: { title: '', type: 'PDF', description: '', file: null },
                  fields: [
                    { key: 'title', label: 'Title', type: 'text', max: 60 },
                    { key: 'type', label: 'Type', type: 'select', options: ['PDF', 'Slides', 'Audio', 'Link'].map((v) => ({ value: v, label: v })) },
                    { key: 'description', label: 'Short description', type: 'textarea', max: 160 },
                    { key: 'file', label: 'File', type: 'file', accept: 'application/pdf' },
                  ],
                },
              ],
              shows: 'Sermons section of the branch page',
            },
          ],
        },
        {
          title: 'Teams',
          intro: 'Advisory and Pastorate. One wide team photo, then names and roles.',
          fields: [
            {
              key: 'teams',
              label: 'Teams',
              type: 'list',
              add: 'Add a team',
              title: 'name',
              template: { id: '', name: '', text: '', photo: null, members: [] },
              fields: [
                { key: 'name', label: 'Team name', type: 'text', max: 40 },
                { key: 'text', label: 'About the team', type: 'textarea', max: 240 },
                { key: 'photo', label: 'Team photo', type: 'media', ratio: '21:9' },
                {
                  key: 'members',
                  label: 'Members',
                  type: 'list',
                  add: 'Add a member',
                  title: 'name',
                  template: { name: '', role: '' },
                  fields: [
                    { key: 'name', label: 'Name', type: 'text', max: 60 },
                    { key: 'role', label: 'Role', type: 'text', max: 60 },
                  ],
                },
              ],
              shows: 'Our teams section',
            },
          ],
        },
        {
          title: 'Social media',
          intro: 'Only add accounts that are live. Nothing shows until there is a real link.',
          fields: [
            {
              key: 'social',
              label: 'Accounts',
              type: 'list',
              add: 'Add an account',
              title: 'platform',
              template: { platform: 'facebook', url: '', handle: '' },
              fields: [
                { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                { key: 'url', label: 'Link', type: 'link', required: true },
                { key: 'handle', label: 'Handle', type: 'text', max: 40, help: 'e.g. @ImaraLIFEchapel' },
              ],
              shows: '"Follow" section on the branch page, Stories & Socials',
            },
          ],
        },
        {
          title: 'Giving',
          fields: [
            { key: 'give.paybill', label: 'M-Pesa paybill', type: 'text', max: 10, pattern: '^[0-9]{5,8}$', help: 'Numbers only.', shows: 'Give card on the branch page, Give page' },
            { key: 'give.writeup', label: 'A few words about giving here', type: 'textarea', max: 240 },
          ],
        },
      ],
    },
  },
  {
    id: 'pillars',
    title: 'Pillars',
    group: 'Website',
    icon: 'circle-dot',
    intro: 'The five pillars around the circle. Each one has its words, a verse and the buttons people press to take a step.',
    roles: EDITORS,
    kind: 'collection',
    files: ['pillars'],
    preview: '/pillars/',
    collection: {
      groups: [{ path: 'pillars.pillars', label: 'The circle, in order (the first sits at the top)' }],
      key: 'slug',
      title: 'name',
      meta: ['subtitle'],
      fixed: true,
      sortable: true,
      sections: [
        {
          title: 'The words',
          fields: [
            { key: 'name', label: 'Pillar name', type: 'text', required: true, max: 12, shows: 'The circle, the menu, the page' },
            { key: 'subtitle', label: 'Subtitle', type: 'text', max: 50, shows: 'Under the name, in the pamphlet style' },
            { key: 'commitment.tag', label: 'Commitment', type: 'text', max: 24, help: 'e.g. #I’m CONNECTED' },
            { key: 'commitment.text', label: 'Commitment sentence', type: 'textarea', max: 200 },
            { key: 'summary', label: 'Summary', type: 'textarea', max: 300 },
            { key: 'body', label: 'Paragraphs', type: 'list', of: 'textarea', add: 'Add a paragraph' },
            { key: 'stepsNumbered', label: 'Number the steps (1, 2, 3…)', type: 'switch' },
            {
              key: 'steps',
              label: 'Steps',
              type: 'list',
              add: 'Add a step',
              title: 'title',
              template: { title: '', text: '' },
              fields: [
                { key: 'title', label: 'Step', type: 'text', max: 60 },
                { key: 'text', label: 'Explanation', type: 'textarea', max: 240 },
              ],
            },
            { key: 'scripture.reference', label: 'Verse reference', type: 'text', max: 40, help: 'e.g. Hebrews 10:25' },
            { key: 'scripture.text', label: 'Verse text', type: 'textarea', max: 400 },
          ],
        },
        {
          title: 'Action buttons',
          intro: 'The buttons under the pillar, e.g. "Recharge" (YouVersion) or "Join a care group" (ChurchTrac). Leave the link empty to show the button greyed out until it is ready.',
          fields: [
            {
              key: 'actions',
              label: 'Buttons',
              type: 'list',
              add: 'Add a button',
              title: 'label',
              template: { label: '', href: '', note: '' },
              fields: [
                { key: 'label', label: 'Button words', type: 'text', required: true, max: 30 },
                { key: 'href', label: 'Link', type: 'link', help: 'A ChurchTrac, YouVersion or website link. Empty = a blank button.' },
                { key: 'note', label: 'Small note under it', type: 'text', max: 60 },
              ],
              shows: 'The pillar panel on Our Pillars',
            },
          ],
        },
        {
          title: 'Ways to take a next step',
          fields: [
            {
              key: 'ways',
              label: 'Ways',
              type: 'list',
              add: 'Add a way',
              title: 'title',
              template: { title: '', body: '', href: '' },
              fields: [
                { key: 'title', label: 'Title', type: 'text', max: 50 },
                { key: 'body', label: 'One line', type: 'textarea', max: 160 },
                { key: 'href', label: 'Link', type: 'link' },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: 'about',
    title: 'About',
    group: 'Website',
    icon: 'info',
    intro: 'Who we are, our rallying call, our values, Vision 2030 and what we believe.',
    roles: EDITORS,
    kind: 'form',
    files: ['about'],
    preview: '/about/',
    sections: [
      {
        title: 'Top of the page',
        path: 'about.hero',
        fields: [
          { key: 'title', label: 'Headline', type: 'text', max: 60 },
          { key: 'lead', label: 'Opening line', type: 'textarea', max: 240 },
        ],
      },
      {
        title: 'Who we are',
        path: 'about.vision',
        fields: [
          { key: 'who', label: 'Who we are', type: 'textarea', max: 400, shows: 'About → Who we are' },
          { key: 'call', label: 'Our rallying call', type: 'textarea', max: 300 },
          {
            key: 'values',
            label: 'Our values',
            type: 'list',
            add: 'Add a value',
            title: 'title',
            template: { title: '', text: '' },
            fields: [
              { key: 'title', label: 'Value', type: 'text', max: 30 },
              { key: 'text', label: 'One line', type: 'textarea', max: 160 },
            ],
          },
          { key: 'goal', label: 'Vision 2030', type: 'text', max: 120 },
        ],
      },
      {
        title: 'Statement of Faith',
        path: 'about.faith',
        fields: [
          { key: 'summary', label: 'What we believe (short points)', type: 'list', of: 'textarea', add: 'Add a point' },
          { key: 'resource', label: 'Full document', type: 'select', optionsFrom: 'resources', help: 'Upload it in Resources first.' },
        ],
      },
    ],
  },
  {
    id: 'imnew',
    title: 'I\u2019m New page',
    group: 'Website',
    icon: 'sparkles',
    intro: 'The page every "Get Connected" button opens: the welcome, what to expect on a first Sunday, and the connect card.',
    roles: EDITORS,
    kind: 'form',
    files: ['imnew'],
    preview: '/im-new/',
    sections: [
      {
        title: 'The welcome',
        path: 'imnew.hero',
        fields: [
          { key: 'eyebrow', label: 'Small heading', type: 'text', max: 40, shows: 'Small capitals above the headline' },
          { key: 'title', label: 'Headline', type: 'text', max: 60, shows: 'The big words at the top' },
          { key: 'welcome', label: 'Welcome words', type: 'textarea', max: 600, shows: 'The welcome paragraph' },
          { key: 'signature', label: 'Signed', type: 'text', max: 60, shows: 'Under the welcome, in handwriting' },
          { key: 'image', label: 'Photo', type: 'media', ratio: '1:1', photoOnly: true, shows: 'The round photo beside the welcome' },
        ],
      },
      {
        title: 'Your first Sunday',
        intro: 'The slides that walk a visitor through their first visit, in order.',
        path: 'imnew.firstSunday',
        fields: [
          { key: 'title', label: 'Heading', type: 'text', max: 50, shows: 'Above the slides' },
          {
            key: 'slides',
            label: 'Slides',
            type: 'list',
            add: 'Add a slide',
            title: 'title',
            template: { id: '', eyebrow: '', title: '', text: '', image: null },
            fields: [
              { key: 'eyebrow', label: 'Step', type: 'text', max: 30, help: 'e.g. 1 · Arrive', shows: 'Small capitals on the slide' },
              { key: 'title', label: 'Slide headline', type: 'text', max: 60 },
              { key: 'text', label: 'Words', type: 'textarea', max: 300 },
              { key: 'image', label: 'Photo', type: 'media', ratio: '4:3', photoOnly: true },
              { key: 'button', label: 'Button words (last slide)', type: 'text', max: 30, help: 'Opens the connect card. Leave empty for no button.' },
            ],
            shows: 'The "What to expect" slides',
          },
        ],
      },
      {
        title: 'The connect card',
        intro: 'The card opens our ChurchTrac connect form (its link is in Settings).',
        path: 'imnew.connect',
        fields: [
          { key: 'title', label: 'Heading', type: 'text', max: 40, shows: 'Above the card' },
          { key: 'card.title', label: 'Card title', type: 'text', max: 50 },
          { key: 'card.text', label: 'Card words', type: 'textarea', max: 240 },
          { key: 'card.button', label: 'Button words', type: 'text', max: 30, shows: 'The main green button' },
          { key: 'card.note', label: 'Small note', type: 'text', max: 80, shows: 'Under the button' },
        ],
      },
      {
        title: 'Find your nearest location',
        path: 'imnew.locations',
        fields: [
          { key: 'title', label: 'Heading', type: 'text', max: 50 },
          { key: 'text', label: 'Line under it', type: 'text', max: 80 },
        ],
      },
    ],
  },
  {
    id: 'sermons',
    title: 'Sermons page',
    group: 'Website',
    icon: 'play',
    intro: 'The words on the Sermons page. The sermons themselves are added on each location\u2019s screen.',
    roles: EDITORS,
    kind: 'form',
    files: ['sermons'],
    preview: '/sermons/',
    sections: [
      {
        title: 'Top of the page',
        path: 'sermons',
        fields: [
          { key: 'eyebrow', label: 'Small heading', type: 'text', max: 30, shows: 'Small capitals above the headline' },
          { key: 'title', label: 'Headline', type: 'text', max: 70, shows: 'The big words at the top' },
          { key: 'text', label: 'Line under it', type: 'textarea', max: 200 },
          { key: 'cardMore', label: 'Words on each location\u2019s button', type: 'text', max: 30, shows: 'The button on each location card' },
        ],
      },
      {
        title: 'When a location is live',
        intro: 'Shows only while a location has pressed "Go live".',
        path: 'sermons.live',
        fields: [
          { key: 'eyebrow', label: 'Small heading', type: 'text', max: 20 },
          { key: 'title', label: 'Headline', type: 'text', max: 40 },
          { key: 'text', label: 'Line under it', type: 'textarea', max: 200 },
        ],
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy page',
    group: 'Website',
    icon: 'shield',
    intro: 'How the website handles privacy, in plain words. Change it only when what the website does changes.',
    roles: ['admin'],
    kind: 'form',
    files: ['privacy'],
    preview: '/privacy/',
    sections: [
      {
        title: 'Top of the page',
        path: 'privacy.hero',
        fields: [
          { key: 'title', label: 'Headline', type: 'text', max: 60 },
          { key: 'lead', label: 'Opening line', type: 'textarea', max: 240 },
        ],
      },
      {
        title: 'The promises',
        intro: 'Each point is one short promise. Keep them true: the website must do exactly what they say.',
        path: 'privacy',
        fields: [
          { key: 'updated', label: 'Last updated', type: 'date', shows: 'Under the headline' },
          {
            key: 'points',
            label: 'Points',
            type: 'list',
            add: 'Add a point',
            title: 'title',
            template: { icon: 'check', title: '', text: '' },
            fields: [
              { key: 'title', label: 'Point', type: 'text', max: 60 },
              { key: 'text', label: 'Explanation', type: 'textarea', max: 320 },
            ],
            shows: 'The list of promises',
          },
          { key: 'contact', label: 'Who to contact about personal data', type: 'textarea', max: 240, shows: 'At the end of the page' },
          { key: 'policyResource', label: 'Data Protection Policy document', type: 'select', optionsFrom: 'resources', help: 'Upload it in Resources first.' },
        ],
      },
    ],
  },
  {
    id: 'history',
    title: 'Our story',
    group: 'Website',
    icon: 'git-merge',
    intro: 'The milestones of Lifespring Chapel and Nairobi Chapel Imara, and how they became one church. Drag them, or use Move up and Move down.',
    roles: EDITORS,
    kind: 'collection',
    files: ['about'],
    preview: '/about/#history',
    sections: [
      {
        title: 'Introduction',
        path: 'about.history',
        fields: [
          { key: 'title', label: 'Heading', type: 'text', max: 40 },
          { key: 'intro', label: 'Introduction', type: 'textarea', max: 600 },
        ],
      },
    ],
    collection: {
      groups: [{ path: 'about.history.milestones', label: 'Milestones', add: 'Add a milestone', template: { id: '', lineage: 'merged', year: '', title: '', summary: '', body: [], image: null } }],
      key: 'id',
      title: 'title',
      meta: ['year', 'lineage'],
      sortable: true,
      sections: [
        {
          title: 'The milestone',
          fields: [
            { key: 'title', label: 'Title', type: 'text', required: true, max: 70 },
            { key: 'year', label: 'Year', type: 'text', max: 20, help: 'e.g. 2009, or 16 Nov 2025' },
            { key: 'lineage', label: 'Which church', type: 'select', optionsFrom: 'lineages' },
            { key: 'summary', label: 'Short summary', type: 'textarea', max: 240 },
            { key: 'body', label: 'The story', type: 'list', of: 'textarea', add: 'Add a paragraph' },
            { key: 'image', label: 'Photo', type: 'media', ratio: '3:2' },
          ],
        },
      ],
    },
  },
  {
    id: 'giving',
    title: 'Giving',
    group: 'Website',
    icon: 'heart-handshake',
    intro: 'How people give: each location’s paybill, the account words, the steps and the bank details. There are no online payments.',
    roles: EDITORS,
    kind: 'form',
    files: ['give', 'locations'],
    preview: '/give/',
    sections: [
      {
        title: 'Paybill for each location',
        each: { path: 'locations.branches', title: 'name' },
        fields: [{ key: 'give.paybill', label: 'M-Pesa paybill', type: 'text', max: 10, pattern: '^[0-9]{5,8}$', help: 'Numbers only.', shows: 'Give page and the branch page' }],
      },
      {
        title: 'M-Pesa',
        path: 'give.mpesa',
        fields: [
          { key: 'account', label: 'Account number words', type: 'text', max: 80, help: 'What people type as the account, e.g. Tithe or Offering.' },
          { key: 'accountHelp', label: 'Account help line', type: 'textarea', max: 240 },
          { key: 'steps', label: 'The steps', type: 'list', of: 'text', add: 'Add a step', help: 'Write {paybill} where the paybill number goes.' },
        ],
      },
      {
        title: 'Cheque or bank transfer',
        path: 'give.cheque',
        fields: [
          { key: 'payee', label: 'Cheques payable to', type: 'text', max: 60 },
          { key: 'bank', label: 'Bank', type: 'text', max: 60 },
          { key: 'account', label: 'Account number', type: 'text', max: 30 },
        ],
      },
      {
        title: 'Why we give',
        path: 'give.why',
        fields: [
          { key: 'body', label: 'Why we give', type: 'textarea', max: 800 },
          { key: 'verse.reference', label: 'Verse reference', type: 'text', max: 40 },
          { key: 'verse.text', label: 'Verse text', type: 'textarea', max: 400 },
        ],
      },
      {
        title: 'Questions about giving',
        path: 'give',
        fields: [
          {
            key: 'faq',
            label: 'Questions',
            type: 'list',
            add: 'Add a question',
            title: 'question',
            template: { question: '', answer: '' },
            fields: [
              { key: 'question', label: 'Question', type: 'text', max: 120 },
              { key: 'answer', label: 'Answer', type: 'textarea', max: 600 },
            ],
          },
        ],
      },
    ],
  },

  /* ── Content ── */
  {
    id: 'posts',
    title: 'Announcements & updates',
    group: 'Content',
    icon: 'megaphone',
    intro: 'Announcements show on Home and the location pages. Ministry updates are short stories with photos; each gets its own page.',
    roles: ['admin', 'editor', 'branch', 'ministry', 'approver'],
    kind: 'collection',
    files: ['announcements', 'posts'],
    preview: '/news/{key}/',
    collection: {
      groups: [
        {
          path: 'announcements.announcements',
          label: 'Announcements',
          add: 'Add an announcement',
          preview: '/',
          template: { id: '', featured: false, title: '', summary: '', date: '', branch: 'all', ministry: null, media: null, link: null, body: [] },
        },
        {
          path: 'posts.posts',
          label: 'Ministry updates',
          add: 'Add an update',
          template: { id: '', slug: '', title: '', date: '', branch: 'all', ministry: null, text: '', media: null, photos: [], body: [] },
        },
      ],
      key: 'id',
      title: 'title',
      meta: ['date', 'branch'],
      search: true,
      filters: [{ key: 'branch', label: 'Location', optionsFrom: 'branchesAll' }],
      sections: [
        {
          title: 'The post',
          fields: [
            { key: 'title', label: 'Title', type: 'text', required: true, max: 80 },
            { key: 'slug', label: 'Web address', type: 'slug', from: 'title', help: 'The end of the page link: /news/<this>/. Set once; changing it breaks shared links.', only: 'posts.posts' },
            { key: 'summary', label: 'Summary', type: 'textarea', max: 220, only: 'announcements.announcements' },
            { key: 'text', label: 'Summary', type: 'textarea', max: 220, only: 'posts.posts' },
            { key: 'date', label: 'Date', type: 'date', required: true },
            { key: 'publishAt', label: 'Publish', type: 'schedule', help: 'Publish now, or choose a date and time to publish it automatically.' },
            { key: 'branch', label: 'Location', type: 'select', optionsFrom: 'branchesAll' },
            { key: 'ministry', label: 'Ministry', type: 'select', optionsFrom: 'ministries', empty: 'No ministry' },
            { key: 'featured', label: 'Feature it (shows first)', type: 'switch', only: 'announcements.announcements' },
            { key: 'media', label: 'Photo or video', type: 'media', ratio: '3:2' },
            { key: 'link', label: 'Read-more link', type: 'link', only: 'announcements.announcements' },
          ],
        },
        { title: 'The full story', fields: BLOCKS },
        {
          title: 'Gallery',
          only: 'posts.posts',
          fields: [{ key: 'photos', label: 'Photos', type: 'list', of: 'media', add: 'Add a photo', ratio: '4:3' }],
        },
      ],
    },
  },
  {
    id: 'events',
    title: 'Events',
    group: 'Content',
    icon: 'calendar-days',
    intro: 'Add events one by one, or bring in a whole term at once from an Excel or CSV file.',
    roles: ['admin', 'editor', 'branch', 'ministry'],
    kind: 'collection',
    files: ['events'],
    preview: '/events/',
    collection: {
      groups: [
        {
          path: 'events.events',
          label: 'Events',
          add: 'Add an event',
          template: { id: '', featured: false, type: 'ministry', title: '', summary: '', start: '', end: '', branch: 'all', ministry: null, venue: '', media: null },
        },
      ],
      key: 'id',
      title: 'title',
      meta: ['start', 'branch'],
      search: true,
      sort: 'start',
      tools: ['import'],
      filters: [{ key: 'branch', label: 'Location', optionsFrom: 'branchesAll' }],
      sections: [
        {
          title: 'The event',
          fields: [
            { key: 'title', label: 'Event name', type: 'text', required: true, max: 80 },
            { key: 'start', label: 'Starts', type: 'datetime', required: true },
            { key: 'end', label: 'Ends', type: 'datetime' },
            { key: 'type', label: 'Kind of event', type: 'select', options: [{ value: 'church', label: 'Whole church' }, { value: 'branch', label: 'Location' }, { value: 'ministry', label: 'Ministry' }] },
            { key: 'branch', label: 'Location', type: 'select', optionsFrom: 'branchesAll' },
            { key: 'ministry', label: 'Ministry', type: 'select', optionsFrom: 'ministryKinds', empty: 'No ministry' },
            { key: 'venue', label: 'Venue', type: 'text', max: 80 },
            { key: 'summary', label: 'Summary', type: 'textarea', max: 280 },
            { key: 'media', label: 'Photo or video', type: 'media', ratio: '3:2' },
            { key: 'featured', label: 'Feature it on Home', type: 'switch' },
          ],
        },
      ],
    },
  },
  {
    id: 'ministries',
    title: 'Ministries',
    group: 'Content',
    icon: 'users',
    intro: 'Our care communities. Each one can share short updates; choose who may post them.',
    roles: EDITORS,
    kind: 'collection',
    files: ['ministries'],
    preview: '/ministries/',
    collection: {
      groups: [
        {
          path: 'ministries.ministries',
          label: 'Care communities',
          add: 'Add a ministry',
          template: { slug: '', name: '', kind: '', branch: 'all', summary: '', forWho: '', image: null, featured: false, posters: [] },
        },
      ],
      key: 'slug',
      title: 'name',
      meta: ['forWho', 'branch'],
      sortable: true,
      sections: [
        {
          title: 'The ministry',
          fields: [
            { key: 'name', label: 'Name', type: 'text', required: true, max: 40 },
            { key: 'slug', label: 'Short name for links', type: 'slug', from: 'name', help: 'Small letters and dashes, e.g. club-life. Set once.' },
            { key: 'branch', label: 'Where it meets', type: 'select', optionsFrom: 'branchesAll' },
            { key: 'forWho', label: 'Who it’s for', type: 'text', max: 80 },
            { key: 'summary', label: 'Summary', type: 'textarea', max: 240 },
            { key: 'image', label: 'Photo', type: 'media', ratio: '4:3' },
            { key: 'featured', label: 'Show it first', type: 'switch' },
          ],
        },
        {
          title: 'Who may post updates',
          intro: 'These people can post updates for this ministry (as Ministry editors).',
          fields: [
            {
              key: 'posters',
              label: 'People',
              type: 'list',
              add: 'Add a person',
              title: 'name',
              template: { name: '', branch: 'all' },
              fields: [
                { key: 'name', label: 'Name', type: 'text', max: 60 },
                { key: 'branch', label: 'At', type: 'select', optionsFrom: 'branchesAll' },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: 'people',
    title: 'People',
    group: 'Content',
    icon: 'user-round',
    intro: 'Pastors and elders. Nobody appears on the website until their photo and words are approved.',
    roles: ['admin', 'editor', 'approver'],
    kind: 'collection',
    files: ['people'],
    preview: '/about/our-people/',
    collection: {
      groups: [
        { path: 'people.leadPastors', label: 'Lead Pastors', add: 'Add a lead pastor', template: { id: '', name: '', title: 'Lead Pastor', spouse: '', word: '', bio: '', photo: null, approved: false, serves: [] } },
        { path: 'people.foundingPastors', label: 'Founding Pastors', add: 'Add a founding pastor', template: { id: '', name: '', title: 'Founding Pastor', word: '', bio: '', photo: null, approved: false } },
        { path: 'people.elders', label: 'Elders', add: 'Add an elder', template: { id: '', name: '', title: 'Elder', word: '', bio: '', photo: null, approved: false } },
        { path: 'people.executivePastors', label: 'Executive Pastors', add: 'Add an executive pastor', template: { id: '', name: '', title: 'Executive Pastor', branch: 'imara', word: '', bio: '', photo: null, approved: false } },
      ],
      key: 'id',
      title: 'name',
      meta: ['title', 'approved'],
      sortable: true,
      sections: [
        {
          title: 'The person',
          fields: [
            { key: 'name', label: 'Name as it should appear', type: 'text', required: true, max: 60, help: 'e.g. Pst Muthengi' },
            { key: 'title', label: 'Title', type: 'text', max: 40 },
            { key: 'spouse', label: 'Spouse', type: 'text', max: 60, only: 'people.leadPastors' },
            { key: 'branch', label: 'Location', type: 'select', optionsFrom: 'branches', only: 'people.executivePastors' },
            { key: 'serves', label: 'Also serves at', type: 'tags', optionsFrom: 'branches', only: 'people.leadPastors' },
            { key: 'photo', label: 'Photo', type: 'media', ratio: '4:5', photoOnly: true },
            { key: 'word', label: 'A short word', type: 'textarea', max: 240, shows: 'The card' },
            { key: 'bio', label: 'Their full story', type: 'textarea', max: 2000, shows: 'Opens from the card' },
            { key: 'approved', label: 'Approved to show on the website', type: 'switch', roles: ['admin', 'approver'], help: 'Only an approver can switch this on.' },
          ],
        },
      ],
    },
  },
  {
    id: 'stories',
    title: 'Stories',
    group: 'Content',
    icon: 'book-open',
    intro: 'Testimonies of changed lives. Record the person’s permission before a story goes live.',
    roles: ['admin', 'editor', 'branch', 'approver'],
    kind: 'collection',
    files: ['stories'],
    preview: '/stories/{key}/',
    collection: {
      groups: [
        {
          path: 'stories.stories',
          label: 'Stories',
          add: 'Add a story',
          template: { slug: '', approved: false, kind: 'Testimony', title: '', summary: '', date: '', branch: 'all', media: null, photo: null, body: [], photos: [], featured: false, permission: { given: false, by: '', date: '' } },
        },
      ],
      key: 'slug',
      title: 'title',
      meta: ['kind', 'date'],
      search: true,
      sections: [
        {
          title: 'The story',
          fields: [
            { key: 'title', label: 'Title', type: 'text', required: true, max: 80 },
            { key: 'slug', label: 'Web address', type: 'slug', from: 'title', help: '/stories/<this>/' },
            { key: 'kind', label: 'Kind of story', type: 'select', options: ['Testimony', 'Baptism', 'Answered prayer', 'Serving', 'Kids church'].map((v) => ({ value: v, label: v })) },
            { key: 'summary', label: 'Summary', type: 'textarea', max: 220 },
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'branch', label: 'Location', type: 'select', optionsFrom: 'branchesAll' },
            { key: 'media', label: 'Main photo or video', type: 'media', ratio: '3:2' },
            { key: 'featured', label: 'Feature it in the carousel', type: 'switch' },
          ],
        },
        {
          title: 'Permission',
          intro: 'We never publish a story without the person’s permission. Children are never named.',
          fields: [
            { key: 'permission.given', label: 'They gave permission to share this story', type: 'switch', required: true },
            { key: 'permission.by', label: 'Who gave it', type: 'text', max: 60, help: 'Their name, or a parent’s for a child.' },
            { key: 'permission.date', label: 'When', type: 'date' },
            { key: 'approved', label: 'Approved to go live', type: 'switch', roles: ['admin', 'approver'] },
          ],
        },
        { title: 'The full story', fields: BLOCKS },
        { title: 'Gallery', fields: [{ key: 'photos', label: 'Photos', type: 'list', of: 'media', add: 'Add a photo', ratio: '4:3' }] },
      ],
    },
  },
  {
    id: 'resources',
    title: 'Resources',
    group: 'Content',
    icon: 'file-text',
    intro: 'Documents people can download: the Constitution, the Statement of Faith, policies.',
    roles: EDITORS,
    kind: 'collection',
    files: ['resources'],
    preview: '/about/resources/',
    collection: {
      groups: [{ path: 'resources.resources', label: 'Documents', add: 'Add a document', template: { id: '', title: '', type: 'PDF', category: 'Church documents', file: null, summary: '' } }],
      key: 'id',
      title: 'title',
      meta: ['category', 'type'],
      sortable: true,
      sections: [
        {
          title: 'The document',
          fields: [
            { key: 'title', label: 'Title', type: 'text', required: true, max: 80 },
            { key: 'category', label: 'Category', type: 'select', options: ['Church documents', 'Policies', 'Teaching', 'Forms'].map((v) => ({ value: v, label: v })) },
            { key: 'summary', label: 'Description', type: 'textarea', max: 240 },
            { key: 'file', label: 'PDF file', type: 'file', accept: 'application/pdf' },
          ],
        },
      ],
    },
  },
  {
    id: 'media',
    title: 'Photos & media',
    group: 'Content',
    icon: 'images',
    intro: 'Every photo on the website, where it is used, and the permission we have for it.',
    roles: ['admin', 'editor', 'approver', 'branch'],
    kind: 'custom',
    files: ['studio'],
  },

  /* ── Look ── */
  {
    id: 'theme',
    title: 'Theme of the year',
    group: 'Look',
    icon: 'palette',
    intro: 'Each year’s theme brings its own colours. Pick them here: the preview updates as you go, and colours that are hard to read are blocked.',
    roles: EDITORS,
    kind: 'custom',
    files: ['theme', 'studio'],
    preview: '/',
  },

  /* ── Admin ── */
  {
    id: 'users',
    title: 'Users & roles',
    group: 'Admin',
    icon: 'shield',
    intro: 'Who can sign in to the Studio and what each person can do.',
    roles: ['admin'],
    kind: 'custom',
    files: ['studio'],
  },
  {
    id: 'settings',
    title: 'Settings',
    group: 'Admin',
    icon: 'settings',
    intro: 'Links used across the website, the cookie choices, and switches for going live.',
    roles: ['admin'],
    kind: 'form',
    files: ['site', 'cookies'],
    sections: [
      {
        title: 'Links',
        path: 'site',
        fields: [
          { key: 'connectCardUrl', label: 'Connect card link (ChurchTrac)', type: 'link', required: true, shows: 'Get Connected (I’m New page)' },
          { key: 'cta.serve.href', label: '"I’d like to serve" link', type: 'link', help: 'The ChurchTrac serve form. Empty = "coming soon" message.' },
        ],
      },
      {
        title: 'Cookie choices',
        intro: 'What visitors are asked before videos and maps load. If you change what the site loads, press "Ask everyone again".',
        path: 'cookies',
        fields: [
          { key: 'updated', label: 'Policy last updated', type: 'date' },
          { key: 'version', label: 'Ask everyone again', type: 'bump', help: 'Everyone sees the cookie question again on their next visit.' },
          {
            key: 'settings.categories',
            label: 'Categories',
            type: 'list',
            title: 'title',
            fixed: true,
            fields: [
              { key: 'title', label: 'Name', type: 'text', max: 40 },
              { key: 'text', label: 'What it means', type: 'textarea', max: 240 },
            ],
          },
        ],
      },
      {
        title: 'Going live',
        path: 'site',
        fields: [
          { key: 'allowIndexing', label: 'Let search engines find the website', type: 'switch', help: 'Switch on at launch, once the address is final.' },
          { key: 'showSampleLabels', label: 'Show "Sample" labels on example content', type: 'switch' },
        ],
      },
    ],
  },
  {
    id: 'removed',
    title: 'Recently removed',
    group: 'Admin',
    icon: 'trash-2',
    intro: 'Anything removed in the last 30 days. Put it back with one click.',
    roles: ALL,
    kind: 'custom',
  },
  {
    id: 'history-log',
    title: 'History',
    group: 'Admin',
    icon: 'history',
    intro: 'Every saved change, newest first. Go back to any earlier version.',
    roles: ALL,
    kind: 'custom',
  },
];

/** The sidebar groups, in order. */
export const GROUPS = ['Overview', 'Website', 'Content', 'Look', 'Admin'];

/** @param {string} id */
export const screenById = (id) => SCREENS.find((s) => s.id === id);

/** Home page sections: the fields each section can have (by key), for the Home screen. */
/** @type {Record<string, any>} */
export const HOME_FIELDS = {
  eyebrow: { key: 'eyebrow', label: 'Small heading', type: 'text', max: 60, shows: 'The small capital letters just above the headline' },
  title: { key: 'title', label: 'Headline', type: 'text', max: 80, shows: 'The big bold words of this section' },
  script: { key: 'script', label: 'Handwritten line', type: 'text', max: 40, shows: 'The line in handwriting under the headline' },
  text: { key: 'text', label: 'Text', type: 'textarea', max: 400, shows: 'The paragraph under the headline' },
  lead: { key: 'lead', label: 'Opening line', type: 'textarea', max: 300, shows: 'The first line under the headline' },
  statement: { key: 'statement', label: 'Statement', type: 'textarea', max: 300, shows: 'The large sentence beside the numbers' },
  image: { key: 'image', label: 'Background photo or video', type: 'media', ratio: '16:9', shows: 'Behind the whole banner (a YouTube video plays silently, once visitors allow videos)' },
  media: { key: 'media', label: 'Photo or video', type: 'media', ratio: '3:2', shows: 'The picture beside the text' },
  linkLabel: { key: 'linkLabel', label: 'Link words', type: 'text', max: 40, shows: 'The small link under each card' },
  count: { key: 'count', label: 'How many to show', type: 'number', min: 1, max: 12, shows: 'How many cards appear in this section' },
  button: { ...ctaButton('button', 'Button'), shows: 'The button at the end of this section' },
  link: { ...ctaButton('link', 'Link'), shows: 'The "see all" link at the end of this section' },
  buttons: {
    key: 'buttons',
    label: 'Buttons',
    type: 'list',
    shows: 'The buttons under the headline, left to right',
    add: 'Add a button',
    title: 'label',
    template: { label: '', href: '', variant: 'outline' },
    fields: [
      { key: 'label', label: 'Button words', type: 'text', max: 30 },
      { key: 'href', label: 'Link', type: 'link' },
      { key: 'variant', label: 'Style', type: 'select', options: [{ value: 'primary', label: 'Green (main)' }, { value: 'outline', label: 'Outline' }, { value: 'ghost', label: 'Quiet' }] },
    ],
  },
  items: {
    key: 'items',
    label: 'Items',
    type: 'list',
    shows: 'The tiles or numbers in this section, in order',
    add: 'Add an item',
    title: 'title',
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 60 },
      { key: 'value', label: 'Number', type: 'number', min: 0 },
      { key: 'suffix', label: 'After the number', type: 'text', max: 4, help: 'e.g. + or %' },
      { key: 'label', label: 'Label', type: 'text', max: 40 },
      { key: 'text', label: 'Text', type: 'text', max: 160 },
      { key: 'href', label: 'Link', type: 'link' },
    ],
    onlyKeys: true,
  },
};

/** One plain sentence per home section: what it is on the page. */
/** @type {Record<string, string>} */
export const HOME_SECTION_HELP = {
  hero: 'The big banner at the very top: the first thing everyone sees.',
  'ways-in': 'The tiles under the banner: quick ways into the website.',
  sunday: 'This Sunday: a short invitation and where to find us.',
  pillars: 'The circle of pillars with a short introduction and a button.',
  metrics: 'The numbers that tell our story, beside a photo.',
  'new-here': 'The green "New here?" strip. Its words are shared by every page (Settings).',
  happening: 'The latest announcements. Hidden by itself when there are none.',
  'missed-sunday': 'The latest sermon from each location that has one.',
  ministries: 'A taste of our care communities, with a link to all of them.',
  locations: 'A card for each of our locations.',
  stories: 'Stories of changed lives. Hidden by itself when there are none.',
  cta: 'The closing band with the Get Connected button.',
};

/** Friendly names for the home sections (by id). */
/** @type {Record<string, string>} */
export const HOME_SECTION_NAMES = {
  hero: 'Welcome (top of the page)',
  'ways-in': 'Ways in',
  sunday: 'This Sunday',
  pillars: 'Our pillars',
  metrics: 'Numbers speak',
  'new-here': 'New here band',
  happening: 'Announcements (only when there are some)',
  'missed-sunday': 'Missed Sunday? (latest sermons)',
  ministries: 'Ministries',
  locations: 'Our locations',
  stories: 'Stories (only when there are some)',
  cta: 'Get Connected band',
};
