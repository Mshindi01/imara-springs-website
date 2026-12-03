// @ts-check
/**
 * JSDoc types for src/data/*.json, the build context and page modules.
 * Nothing is exported at runtime. Import types with:
 *   /** @typedef {import('../lib/types.mjs').BuildContext} BuildContext *\/
 *
 * Conventions in the data files:
 *  - Unknown facts are the string "[CONFIRM]" or "[CONFIRM: what we need]".
 *  - Draft copy we wrote (not yet approved) starts with "[Draft] ".
 *  - Unknown lists are empty arrays; sections hide themselves when a list is empty.
 *  - Colours are token names ("accent", "blue", "sky", "teal"), never hex.
 */

/** @typedef {{ label: string, href: string }} Link */
/** @typedef {Link & { menu?: 'locations' | 'pillars', children?: Link[] }} NavItem */

/**
 * @typedef {object} Site
 * @property {string} name
 * @property {string} shortName
 * @property {string} wordmark
 * @property {string} tagline
 * @property {string[]} taglineWords
 * @property {string} description
 * @property {string} lang
 * @property {string} url              Production URL. Netlify's URL env var overrides it at build time.
 * @property {string} basePath         "" at a domain root, "/sub" under a sub-path.
 * @property {string | null} customDomain
 * @property {boolean} allowIndexing   false while the site is a draft: noindex everywhere.
 * @property {string} connectCardUrl   ChurchTrac connect card (used only on /im-new/).
 * @property {string[]} leadPastors
 * @property {{ primary: Link, give: Link, newHere: Link & { text: string } }} cta
 * @property {NavItem[]} nav
 * @property {{ columns: { title: string, links: Link[] }[], legal: Link[] }} footer
 * @property {{ platform: string, label: string, url: string }[]} social
 * @property {{ enabled: boolean, text: string, linkLabel: string, href: string }} [reviewBanner]
 *   A slim "Draft preview" bar above the header for client reviews. Off by default;
 *   href: where feedback goes (a form or mailto:), optional.
 */

/**
 * @typedef {object} Theme  The theme of the year.
 * @property {number} year
 * @property {string} name
 * @property {string} accent  hex
 * @property {string} deep    hex
 * @property {string} sky     hex
 * @property {string} heroImage  path inside assets/
 * @property {string} tagline
 */

/**
 * @typedef {object} Pillar  One of the five ministry pillars (Connect · Follow · Belong · Grow · Go),
 *   in the order they sit around the circle (positions are computed from the count).
 * @property {string} slug
 * @property {string} name         shown as the pamphlet wordmark (uppercase, blue)
 * @property {string} subtitle     the pamphlet's line under it ("Worship and Prayer Services")
 * @property {{ tag: string, text: string }} commitment  "#I'm CONNECTED" + what it means
 * @property {string} summary
 * @property {string[]} body       paragraphs
 * @property {{ title: string, text: string }[]} [steps]  e.g. Follow's four steps, Belong's communities
 * @property {boolean} [stepsNumbered]  true when the steps are a sequence (Follow)
 * @property {{ reference: string, text: string }} scripture
 * @property {{ label: string, href: string, note?: string }[]} actions
 *   The action buttons (ChurchTrac / YouVersion links); the CMS adds, removes, edits and
 *   reorders them. An empty href renders a blank button (no link) until the link is added.
 * @property {{ title: string, body: string, href?: string }[]} ways  "Ways to take a next step"
 * @property {string[]} photos  ids from photos.json (the circle's photo ring)
 */

/**
 * @typedef {object} Person
 * @property {string} id
 * @property {string} name
 * @property {string} [role]   Dream Team role (e.g. "Worship")
 * @property {string} [title]  Leaders: "Lead Pastor", "Elder", "Executive Pastor"
 * @property {string} [word]   Leaders: one short word of encouragement for the card (not a CV)
 * @property {string} [bio]    Leaders: the full story, shown in a modal (blank line = new paragraph)
 * @property {string} [spouse]
 * @property {string | null} [photo]
 * @property {boolean} [executive]
 * @property {boolean} approved  Only approved people (photo + bio) are published.
 * @property {boolean} [sample]  A clearly-labelled sample card (layout preview; never a real photo)
 * @property {string[]} [serves] Lead pastors: branch slugs where they also serve (adds a section to that branch page)
 * @property {string} [branch]   Executive pastors: the branch slug they lead
 */

/**
 * @typedef {object} Branch
 * @property {string} slug
 * @property {string} name
 * @property {string} area
 * @property {string} [phone]  the location's phone line (from the church's pamphlet)
 * @property {string} welcome
 * @property {{ day: string, time: string, name: string }[]} services
 * @property {{ name: string, address: string, directionsUrl: string, mapQuery: string }} venue
 * @property {{ channelUrl: string, latest: { id: string, title: string, date?: string, resources?: import('../partials/sermon-resources.mjs').SermonResource[] }[] }} youtube
 * @property {import('../partials/team-card.mjs').Team[]} [teams]  Advisory + Pastorate: team photos, not individual profiles
 * @property {{ platform: 'youtube' | 'instagram' | 'facebook', url: string, handle?: string, sample?: boolean }[]} [social]
 *   This branch's own accounts (each branch has different ones, some none); the Stories &
 *   Socials page shows them per location.
 * @property {string} [heroMedia]  Optional photo key or YouTube link behind the branch hero (partials/media.mjs)
 * @property {{ url: string, title: string, sample?: boolean }} live  A live service: set the YouTube link while the
 *   church is live (CMS in Part C) and the branch page shows a full-width live player; "" = nothing shows.
 * @property {{ writeup: string, paybill?: string }} give  paybill: the M-Pesa business number
 * @property {Person[]} dreamTeam  The section hides when this is empty.
 * @property {string} image
 */

/**
 * @typedef {object} FamilyEntry  Kisima / Compassion (their own websites).
 * @property {string} slug
 * @property {string} name
 * @property {string} url
 * @property {boolean} external
 * @property {'green' | 'blue'} style
 * @property {string} blurb
 */

/**
 * @typedef {object} Ministry
 * @property {string} slug
 * @property {string} name
 * @property {string} summary
 * @property {string} forWho
 * @property {string} meets
 * @property {string | null} [image]
 * @property {string} [kind]      "youth", "children", "women", … (groups the same ministry across locations)
 * @property {string[]} [branches] The locations it runs at (branch slugs); none or all four = the whole church.
 *                                Tagging is what shows it on /ministries/ AND on those branch pages (lib/data.mjs ministryPlaces).
 * @property {boolean} [featured]
 * @property {boolean} [sample]
 * @property {boolean} [featured]  shown in the carousel at the top of /stories/
 */

/**
 * @typedef {object} Post  A ministry update (posts.json; a CMS post type in Part C)
 * @property {string} id
 * @property {boolean} [sample]
 * @property {string} title
 * @property {string} date       YYYY-MM-DD
 * @property {string} branch     branch slug or "all"
 * @property {string} [ministry] ministries.json slug
 * @property {string} text
 * @property {string[]} photos   up to 2 photo/placeholder keys
 * @property {{ videoId: string, title: string }[]} [youtube]
 */

/**
 * @typedef {object} Announcement
 * @property {string} id
 * @property {boolean} [sample]  true for Part A sample data
 * @property {boolean} featured
 * @property {string} title
 * @property {string} summary
 * @property {string} date  YYYY-MM-DD
 * @property {string} branch  branch slug or "all"
 * @property {string | null} ministry
 * @property {string | null} link
 */

/**
 * @typedef {object} ChurchEvent
 * @property {string} id
 * @property {boolean} [sample]
 * @property {boolean} [featured]
 * @property {'church' | 'branch' | 'ministry'} type
 * @property {string} title
 * @property {string} summary
 * @property {string} start  ISO date-time
 * @property {string} [end]
 * @property {string} branch
 * @property {string | null} ministry
 * @property {string} [venue]
 */

/**
 * @typedef {object} Resource
 * @property {string} id
 * @property {string} title
 * @property {string} type
 * @property {string | null} file  path inside assets/docs/
 * @property {string} summary
 */

/**
 * @typedef {object} Story  A testimony or story, shared with permission (approved), or a labelled sample.
 * @property {string} slug
 * @property {string} title
 * @property {string} summary
 * @property {string | import('./data.mjs').ArticleBlock[]} body  blocks: p · quote · image · youtube
 * @property {string} [kind]    "Testimony", "Baptism", … (the chip on the page)
 * @property {string} [date]
 * @property {string} [branch]
 * @property {string | null} [media]  hero: a photo key or a YouTube link
 * @property {string} [photo]   the card image
 * @property {string[]} [photos]
 * @property {boolean} approved
 * @property {boolean} [sample]
 */

/**
 * @typedef {object} Photo  A real photo. Children only with consent, never named.
 * @property {string} id
 * @property {string} file  path inside assets/images/
 * @property {string} alt
 * @property {boolean} children
 * @property {boolean} consent
 * @property {string} [credit]
 * @property {number} [width]   intrinsic size of the largest export (no layout shift)
 * @property {number} [height]
 * @property {number[]} [widths]  exported widths: <name>-<w>.avif/.webp/.<ext> (docs/IMAGES.md)
 */

/**
 * @typedef {object} Placeholder  A branded SVG generated by the build.
 * @property {string} id
 * @property {string} label
 * @property {number} width
 * @property {number} height
 * @property {'deep' | 'blue' | 'accent' | 'sky' | 'teal' | 'mist'} tone
 * @property {boolean} [bare]  no label (purely decorative uses, e.g. the pillars ring)
 * @property {boolean} [center]  a centred two-line label (for circle crops)
 */

/**
 * @typedef {object} SiteData
 * @property {Site} site
 * @property {Theme} theme
 * @property {any} home
 * @property {{ intro: any, page: any, orderConfirmed: boolean, pillars: Pillar[] }} pillars
 * @property {{ intro: any, page: any, branchPage: any, branches: Branch[], family: FamilyEntry[], contacts: any }} locations
 * @property {any} sermons
 * @property {any} about
 * @property {any} imnew
 * @property {any} privacy
 * @property {{ intro: any, ministries: Ministry[] }} ministries
 * @property {{ note: string, posts: Post[] }} posts
 * @property {{ events: ChurchEvent[] }} events
 * @property {{ announcements: Announcement[] }} announcements
 * @property {{ meta: any, page: any, leadPastors: Person[], foundingPastors: Person[], elders: Person[], executivePastors: Person[] }} people
 * @property {{ meta: any, page: any, resources: Resource[] }} resources
 * @property {{ intro: any, meta: any, page: any, stories: Story[] }} stories
 * @property {any} give
 * @property {{ photos: Photo[], placeholders: Placeholder[] }} photos
 */

/**
 * @typedef {object} PageMeta
 * @property {string} title        Page title (the site name is appended).
 * @property {string} description  Meta description (50–160 characters).
 * @property {string[]} [modules]  JS modules this page needs (see main.js).
 * @property {string} [bodyClass]
 * @property {boolean} [noindex]
 * @property {boolean} [fullTitle] Use `title` as-is (don't append the site name).
 * @property {boolean} [chrome]    false → minimal shell without header / footer / bands.
 * @property {boolean} [newHere]   false → hide the "New here?" band on this page.
 * @property {string} [ogImage]    share image inside assets/ (default images/og-default.png)
 * @property {Record<string, unknown>} [jsonLd]  structured data for the page
 * @property {boolean} [studio]    the Studio (Part C1): its own shell, noindex, never linked
 * @property {string} [screen]     the Studio screen id (assets/js/studio/schema.js)
 */

/**
 * @typedef {object} BuildContext
 * @property {Site} site
 * @property {Theme} theme
 * @property {SiteData} data
 * @property {Record<string, string>} tokens  Custom properties from tokens.css (+ theme overrides).
 * @property {string} route  The page's path, e.g. "/about/".
 * @property {boolean} dev
 * @property {Map<string, string>} [titles]  route → page title (all pages; breadcrumb data)
 */

/**
 * @typedef {object} PageModule
 * @property {PageMeta | ((ctx: BuildContext) => PageMeta)} meta
 * @property {(ctx: BuildContext) => import('./html.mjs').SafeHtml} render
 */

/**
 * @typedef {object} GeneratedPage  Returned by src/templates/*.mjs routes().
 * @property {string} route
 * @property {PageMeta} meta
 * @property {(ctx: BuildContext) => import('./html.mjs').SafeHtml} render
 * @property {{ name: string, content: string }[]} [files]  written next to the page (e.g. event.ics)
 */

export {};
