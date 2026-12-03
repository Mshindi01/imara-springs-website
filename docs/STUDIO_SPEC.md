# Studio spec (C1 prototype → C2 database)

> **Generated** by `npm run studio:spec` from `src/assets/js/studio/schema.js`. Don't edit the tables by hand: change the schema, rebuild, re-run.
> Status: **draft for client review** (see `docs/STUDIO_REVIEW.md`). When every screen is signed off, this file is the input for C2's database design (`docs/DB_SCHEMA.md`, Gate 1).

## How the prototype works
- **Where:** `/studio/` on the Netlify site. Hidden from search engines (noindex, `Disallow: /studio/`, not in the sitemap) and never linked from the public site (`tools/check.mjs` enforces all of this). The address is unlisted, not secret: anyone with it can open the Studio, and its data includes everything in `src/data`, including unapproved bios (Dennis's decision, 2026-12-03).
- **Data:** the build writes `dist/studio/seed.json` (every `src/data` file, the colour tokens, a hash). Edits live in this browser only (`localStorage` key `imara-studio-draft`, version 1: the changed files, Recently removed, History, the mock user). Photos added in the Studio are cropped, compressed (WebP, JPEG fallback; sizes 2400/1600/800 for wide slots, 1600/800 otherwise; camera data and GPS dropped) and kept in IndexedDB (`imara-studio`). **Reset** clears both.
- **Saving:** one main action per screen, **Save draft** (Ctrl/⌘ + S). Every field is checked first (needed fields, link format, no WhatsApp, Kenyan phone numbers, unique web addresses, readable colours); problems are listed with links to each field.
- **History:** each save keeps the version before it (per data file, latest 60). **Go back** restores it, and is itself a change that can be undone.
- **Recently removed:** removing a list item keeps it for 30 days with where it was; **Put it back** restores it in place.
- **Preview:** opens the public page beside a list of what changed on this device (the website itself changes only in C2). The Theme screen is a true live preview.
- **The website grows with its content:** each location screen shows which sections are live and which stay hidden until they have something in them (mirrors `branchHas()` in `src/templates/location.mjs`).

## Notes for C2 (the database)
- **New fields the Studio adds** (not in `src/data` yet): `stories[].permission.{given,by,date}`, `ministries[].posters[]` (who may post updates), `resources[].category`, `announcements[]/posts[].publishAt`, `locations.branches[].live.{startedAt,expiresAt}`, `cookies.version` (bumping it re-asks every visitor), and the Studio-only data: users, roles and scopes, per-photo consent (`studio.media`), past themes and the scheduled theme switch.
- **Rich text:** paragraph blocks store a safe HTML subset (`<strong> <em> <a href> <br>` only); the public templates render paragraphs as plain text today, so C2 must render the subset (and re-sanitise on the server).
- **Media values** are one of: a photo id, an `images/…` path, a YouTube link, or (prototype only) `studio-photo:<id>`. In C2 they become rows in the media table (original, crops, focal point in % of the crop, consent fields, where used).
- **Keys:** locations and pillars by `slug` (fixed set); ministries and stories by `slug`; posts by `id` + unique `slug` (`/news/<slug>/`); events, people, milestones, resources by `id`. New items get `<slug-of-title>-<3 random chars>`.
- **Role scopes** are enforced in the prototype's lists only (UI); C2 must enforce them on the server.
- **Social platforms:** YouTube, Facebook, Instagram, TikTok, X (Twitter).

## Roles

- **Admin:** Everything, including users, roles and settings.
- **Editor:** All website content. Not users or settings.
- **Branch editor:** Only their own location: its page, its sermons, its events and updates.
- **Ministry editor:** Updates and events for their ministry at their location.
- **Approver:** Approves people, photos and stories before they go live.

| Screen | Admin | Editor | Branch editor | Ministry editor | Approver |
|---|---|---|---|---|---|
| Dashboard | yes | yes | yes | yes | yes |
| Home page | yes | yes |  |  |  |
| Locations | yes | yes | yes |  |  |
| Pillars | yes | yes |  |  |  |
| About | yes | yes |  |  |  |
| I’m New page | yes | yes |  |  |  |
| Sermons page | yes | yes |  |  |  |
| Privacy page | yes |  |  |  |  |
| Our story | yes | yes |  |  |  |
| Giving | yes | yes |  |  |  |
| Announcements & updates | yes | yes | yes | yes | yes |
| Events | yes | yes | yes | yes |  |
| Ministries | yes | yes |  |  |  |
| People | yes | yes |  |  | yes |
| Stories | yes | yes | yes |  | yes |
| Resources | yes | yes |  |  |  |
| Photos & media | yes | yes | yes |  | yes |
| Theme of the year | yes | yes |  |  |  |
| Users & roles | yes |  |  |  |  |
| Settings | yes |  |  |  |  |
| Recently removed | yes | yes | yes | yes | yes |
| History | yes | yes | yes | yes | yes |

("Branch editor" sees only their own location, and its posts and events; "Ministry editor" only their ministry's posts and events.)

## Screens

### Sign in (`/studio/`)

This is a practice version of the Studio. Type any name and choose a role to see what that person would see.

- **Who sees it:** Everyone

### Dashboard (`/studio/dashboard/`)

What needs your attention, what changed recently, and quick ways to get going.

- **Who sees it:** Everyone

### Home page (`/studio/home/`)

Choose which sections show on the home page and in what order, and edit their words, photos and videos.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/home.json`
- **Preview:** `/`

- **Sections:** Welcome (top of the page) · Ways in · This Sunday · Our pillars · Numbers speak · New here band · Announcements (only when there are some) · Missed Sunday? (latest sermons) · Ministries · Our locations · Stories (only when there are some) · Get Connected band. Each: `home.sections[].visible` (Yes / no) and its order; then whichever of these fields the section has:

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Small heading | `home.sections[].eyebrow` | Short text |  | ≤ 60 chars | Admin, Editor | The small capital letters just above the headline |
| Headline | `home.sections[].title` | Short text |  | ≤ 80 chars | Admin, Editor | The big bold words of this section |
| Handwritten line | `home.sections[].script` | Short text |  | ≤ 40 chars | Admin, Editor | The line in handwriting under the headline |
| Text | `home.sections[].text` | Long text |  | ≤ 400 chars | Admin, Editor | The paragraph under the headline |
| Opening line | `home.sections[].lead` | Long text |  | ≤ 300 chars | Admin, Editor | The first line under the headline |
| Statement | `home.sections[].statement` | Long text |  | ≤ 300 chars | Admin, Editor | The large sentence beside the numbers |
| Background photo or video | `home.sections[].image` | Photo (cropped + compressed) or YouTube video |  | shape 16:9 | Admin, Editor | Behind the whole banner (a YouTube video plays silently, once visitors allow videos) |
| Photo or video | `home.sections[].media` | Photo (cropped + compressed) or YouTube video |  | shape 3:2 | Admin, Editor | The picture beside the text |
| Link words | `home.sections[].linkLabel` | Short text |  | ≤ 40 chars | Admin, Editor | The small link under each card |
| How many to show | `home.sections[].count` | Number |  | 1–12 | Admin, Editor | How many cards appear in this section |
| Button | `home.sections[].button` | Group |  |  | Admin, Editor | The button at the end of this section |
| &nbsp;&nbsp;↳ Button words | `home.sections[].button.label` | Short text |  | ≤ 30 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Button link | `home.sections[].button.href` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin, Editor |  |
| Link | `home.sections[].link` | Group |  |  | Admin, Editor | The "see all" link at the end of this section |
| &nbsp;&nbsp;↳ Button words | `home.sections[].link.label` | Short text |  | ≤ 30 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Button link | `home.sections[].link.href` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin, Editor |  |
| Buttons | `home.sections[].buttons[]` | List (add, remove, reorder) |  |  | Admin, Editor | The buttons under the headline, left to right |
| &nbsp;&nbsp;↳ Button words | `home.sections[].buttons[].label` | Short text |  | ≤ 30 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Link | `home.sections[].buttons[].href` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Style | `home.sections[].buttons[].variant` | Choice |  | primary / outline / ghost | Admin, Editor |  |
| Items | `home.sections[].items[]` | List (add, remove, reorder) |  |  | Admin, Editor | The tiles or numbers in this section, in order |
| &nbsp;&nbsp;↳ Title | `home.sections[].items[].title` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Number | `home.sections[].items[].value` | Number |  | 0– | Admin, Editor |  |
| &nbsp;&nbsp;↳ After the number | `home.sections[].items[].suffix` | Short text |  | ≤ 4 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Label | `home.sections[].items[].label` | Short text |  | ≤ 40 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Text | `home.sections[].items[].text` | Short text |  | ≤ 160 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Link | `home.sections[].items[].href` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin, Editor |  |

### Locations (`/studio/locations/`)

Each location has its own page. Sections appear on the page only once they have something in them.

- **Who sees it:** Admin, Editor, Branch editor
- **Edits:** `src/data/locations.json`
- **Preview:** `/locations/{key}/`

- **Items:** Our locations (`locations.branches[]`); key `slug`; fixed (no add/remove)

**The basics**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Location name | `locations.branches[].name` | Short text | yes | ≤ 40 chars | Admin, Editor, Branch editor | Page title, menus, cards |
| Area or neighbourhood | `locations.branches[].area` | Short text |  | ≤ 60 chars | Admin, Editor, Branch editor | Above the page title |
| Welcome words | `locations.branches[].welcome` | Long text |  | ≤ 280 chars | Admin, Editor, Branch editor | Under the page title |
| Phone number | `locations.branches[].phone` | Kenyan phone number |  |  | Admin, Editor, Branch editor | "Talk to us" on the page and the Locations list |
| Card photo | `locations.branches[].image` | Photo (cropped + compressed) or YouTube video |  | shape 4:3 | Admin, Editor, Branch editor | The location card on Locations and Home |

**Sunday services**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Services | `locations.branches[].services[]` | List (add, remove, reorder) |  |  | Admin, Editor, Branch editor | Hero facts and the Find us section |
| &nbsp;&nbsp;↳ Day | `locations.branches[].services[].day` | Choice |  | Sunday / Saturday / Friday / Wednesday | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Time | `locations.branches[].services[].time` | Short text |  | ≤ 20 chars | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Service name | `locations.branches[].services[].name` | Short text |  | ≤ 40 chars | Admin, Editor, Branch editor |  |

**Where we meet**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Venue name | `locations.branches[].venue.name` | Short text |  | ≤ 80 chars | Admin, Editor, Branch editor |  |
| Address | `locations.branches[].venue.address` | Long text |  | ≤ 200 chars | Admin, Editor, Branch editor |  |
| Map search words | `locations.branches[].venue.mapQuery` | Short text |  |  | Admin, Editor, Branch editor |  |
| Directions link | `locations.branches[].venue.directionsUrl` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin, Editor, Branch editor |  |

**We’re live**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Live service | `locations.branches[].live` | Live link + title, start and auto-expiry |  |  | Admin, Editor, Branch editor | Live player on the branch page, Home and Sermons |

**Sermons**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| YouTube channel link | `locations.branches[].youtube.channelUrl` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin, Editor, Branch editor | "More on YouTube" button |
| Latest sermons | `locations.branches[].youtube.latest[]` | List (add, remove, reorder) |  |  | Admin, Editor, Branch editor | Sermons section of the branch page |
| &nbsp;&nbsp;↳ YouTube link | `locations.branches[].youtube.latest[].id` | YouTube link | yes |  | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Sermon title | `locations.branches[].youtube.latest[].title` | Short text |  | ≤ 90 chars | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Date preached | `locations.branches[].youtube.latest[].date` | Date |  |  | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Notes and slides | `locations.branches[].youtube.latest[].resources[]` | List (add, remove, reorder) |  |  | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ Title | `locations.branches[].youtube.latest[].resources[].title` | Short text |  | ≤ 60 chars | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ Type | `locations.branches[].youtube.latest[].resources[].type` | Choice |  | PDF / Slides / Audio / Link | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ Short description | `locations.branches[].youtube.latest[].resources[].description` | Long text |  | ≤ 160 chars | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ File | `locations.branches[].youtube.latest[].resources[].file` | File (PDF) |  |  | Admin, Editor, Branch editor |  |

**Teams**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Teams | `locations.branches[].teams[]` | List (add, remove, reorder) |  |  | Admin, Editor, Branch editor | Our teams section |
| &nbsp;&nbsp;↳ Team name | `locations.branches[].teams[].name` | Short text |  | ≤ 40 chars | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ About the team | `locations.branches[].teams[].text` | Long text |  | ≤ 240 chars | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Team photo | `locations.branches[].teams[].photo` | Photo (cropped + compressed) or YouTube video |  | shape 21:9 | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Members | `locations.branches[].teams[].members[]` | List (add, remove, reorder) |  |  | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ Name | `locations.branches[].teams[].members[].name` | Short text |  | ≤ 60 chars | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ Role | `locations.branches[].teams[].members[].role` | Short text |  | ≤ 60 chars | Admin, Editor, Branch editor |  |

**Social media**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Accounts | `locations.branches[].social[]` | List (add, remove, reorder) |  |  | Admin, Editor, Branch editor | "Follow" section on the branch page, Stories & Socials |
| &nbsp;&nbsp;↳ Platform | `locations.branches[].social[].platform` | Choice |  | youtube / facebook / instagram / tiktok / x | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Link | `locations.branches[].social[].url` | Link (https://, tel:, mailto: or /page/; never WhatsApp) | yes |  | Admin, Editor, Branch editor |  |
| &nbsp;&nbsp;↳ Handle | `locations.branches[].social[].handle` | Short text |  | ≤ 40 chars | Admin, Editor, Branch editor |  |

**Giving**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| M-Pesa paybill | `locations.branches[].give.paybill` | Short text |  | ≤ 10 chars; pattern `^[0-9]{5,8}$` | Admin, Editor, Branch editor | Give card on the branch page, Give page |
| A few words about giving here | `locations.branches[].give.writeup` | Long text |  | ≤ 240 chars | Admin, Editor, Branch editor |  |

### Pillars (`/studio/pillars/`)

The five pillars around the circle. Each one has its words, a verse and the buttons people press to take a step.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/pillars.json`
- **Preview:** `/pillars/`

- **Items:** The circle, in order (the first sits at the top) (`pillars.pillars[]`); key `slug`; fixed (no add/remove); reorder by drag or Move up/down

**The words**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Pillar name | `pillars.pillars[].name` | Short text | yes | ≤ 12 chars | Admin, Editor | The circle, the menu, the page |
| Subtitle | `pillars.pillars[].subtitle` | Short text |  | ≤ 50 chars | Admin, Editor | Under the name, in the pamphlet style |
| Commitment | `pillars.pillars[].commitment.tag` | Short text |  | ≤ 24 chars | Admin, Editor |  |
| Commitment sentence | `pillars.pillars[].commitment.text` | Long text |  | ≤ 200 chars | Admin, Editor |  |
| Summary | `pillars.pillars[].summary` | Long text |  | ≤ 300 chars | Admin, Editor |  |
| Paragraphs | `pillars.pillars[].body[]` | List (add, remove, reorder) |  | each: Long text | Admin, Editor |  |
| Number the steps (1, 2, 3…) | `pillars.pillars[].stepsNumbered` | Yes / no |  |  | Admin, Editor |  |
| Steps | `pillars.pillars[].steps[]` | List (add, remove, reorder) |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Step | `pillars.pillars[].steps[].title` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Explanation | `pillars.pillars[].steps[].text` | Long text |  | ≤ 240 chars | Admin, Editor |  |
| Verse reference | `pillars.pillars[].scripture.reference` | Short text |  | ≤ 40 chars | Admin, Editor |  |
| Verse text | `pillars.pillars[].scripture.text` | Long text |  | ≤ 400 chars | Admin, Editor |  |

**Action buttons**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Buttons | `pillars.pillars[].actions[]` | List (add, remove, reorder) |  |  | Admin, Editor | The pillar panel on Our Pillars |
| &nbsp;&nbsp;↳ Button words | `pillars.pillars[].actions[].label` | Short text | yes | ≤ 30 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Link | `pillars.pillars[].actions[].href` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Small note under it | `pillars.pillars[].actions[].note` | Short text |  | ≤ 60 chars | Admin, Editor |  |

**Ways to take a next step**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Ways | `pillars.pillars[].ways[]` | List (add, remove, reorder) |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Title | `pillars.pillars[].ways[].title` | Short text |  | ≤ 50 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ One line | `pillars.pillars[].ways[].body` | Long text |  | ≤ 160 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Link | `pillars.pillars[].ways[].href` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin, Editor |  |

### About (`/studio/about/`)

Who we are, our rallying call, our values, Vision 2030 and what we believe.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/about.json`
- **Preview:** `/about/`

**Top of the page**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Headline | `about.hero.title` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| Opening line | `about.hero.lead` | Long text |  | ≤ 240 chars | Admin, Editor |  |

**Who we are**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Who we are | `about.vision.who` | Long text |  | ≤ 400 chars | Admin, Editor | About → Who we are |
| Our rallying call | `about.vision.call` | Long text |  | ≤ 300 chars | Admin, Editor |  |
| Our values | `about.vision.values[]` | List (add, remove, reorder) |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Value | `about.vision.values[].title` | Short text |  | ≤ 30 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ One line | `about.vision.values[].text` | Long text |  | ≤ 160 chars | Admin, Editor |  |
| Vision 2030 | `about.vision.goal` | Short text |  | ≤ 120 chars | Admin, Editor |  |

**Statement of Faith**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| What we believe (short points) | `about.faith.summary[]` | List (add, remove, reorder) |  | each: Long text | Admin, Editor |  |
| Full document | `about.faith.resource` | Choice |  | from resources | Admin, Editor |  |

### I’m New page (`/studio/imnew/`)

The page every "Get Connected" button opens: the welcome, what to expect on a first Sunday, and the connect card.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/imnew.json`
- **Preview:** `/im-new/`

**The welcome**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Small heading | `imnew.hero.eyebrow` | Short text |  | ≤ 40 chars | Admin, Editor | Small capitals above the headline |
| Headline | `imnew.hero.title` | Short text |  | ≤ 60 chars | Admin, Editor | The big words at the top |
| Welcome words | `imnew.hero.welcome` | Long text |  | ≤ 600 chars | Admin, Editor | The welcome paragraph |
| Signed | `imnew.hero.signature` | Short text |  | ≤ 60 chars | Admin, Editor | Under the welcome, in handwriting |
| Photo | `imnew.hero.image` | Photo (cropped + compressed) or YouTube video |  | shape 1:1; photo only | Admin, Editor | The round photo beside the welcome |

**Your first Sunday**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Heading | `imnew.firstSunday.title` | Short text |  | ≤ 50 chars | Admin, Editor | Above the slides |
| Slides | `imnew.firstSunday.slides[]` | List (add, remove, reorder) |  |  | Admin, Editor | The "What to expect" slides |
| &nbsp;&nbsp;↳ Step | `imnew.firstSunday.slides[].eyebrow` | Short text |  | ≤ 30 chars | Admin, Editor | Small capitals on the slide |
| &nbsp;&nbsp;↳ Slide headline | `imnew.firstSunday.slides[].title` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Words | `imnew.firstSunday.slides[].text` | Long text |  | ≤ 300 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Photo | `imnew.firstSunday.slides[].image` | Photo (cropped + compressed) or YouTube video |  | shape 4:3; photo only | Admin, Editor |  |
| &nbsp;&nbsp;↳ Button words (last slide) | `imnew.firstSunday.slides[].button` | Short text |  | ≤ 30 chars | Admin, Editor |  |

**The connect card**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Heading | `imnew.connect.title` | Short text |  | ≤ 40 chars | Admin, Editor | Above the card |
| Card title | `imnew.connect.card.title` | Short text |  | ≤ 50 chars | Admin, Editor |  |
| Card words | `imnew.connect.card.text` | Long text |  | ≤ 240 chars | Admin, Editor |  |
| Button words | `imnew.connect.card.button` | Short text |  | ≤ 30 chars | Admin, Editor | The main green button |
| Small note | `imnew.connect.card.note` | Short text |  | ≤ 80 chars | Admin, Editor | Under the button |

**Find your nearest location**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Heading | `imnew.locations.title` | Short text |  | ≤ 50 chars | Admin, Editor |  |
| Line under it | `imnew.locations.text` | Short text |  | ≤ 80 chars | Admin, Editor |  |

### Sermons page (`/studio/sermons/`)

The words on the Sermons page. The sermons themselves are added on each location’s screen.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/sermons.json`
- **Preview:** `/sermons/`

**Top of the page**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Small heading | `sermons.eyebrow` | Short text |  | ≤ 30 chars | Admin, Editor | Small capitals above the headline |
| Headline | `sermons.title` | Short text |  | ≤ 70 chars | Admin, Editor | The big words at the top |
| Line under it | `sermons.text` | Long text |  | ≤ 200 chars | Admin, Editor |  |
| Words on each location’s button | `sermons.cardMore` | Short text |  | ≤ 30 chars | Admin, Editor | The button on each location card |

**When a location is live**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Small heading | `sermons.live.eyebrow` | Short text |  | ≤ 20 chars | Admin, Editor |  |
| Headline | `sermons.live.title` | Short text |  | ≤ 40 chars | Admin, Editor |  |
| Line under it | `sermons.live.text` | Long text |  | ≤ 200 chars | Admin, Editor |  |

### Privacy page (`/studio/privacy/`)

How the website handles privacy, in plain words. Change it only when what the website does changes.

- **Who sees it:** Admin
- **Edits:** `src/data/privacy.json`
- **Preview:** `/privacy/`

**Top of the page**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Headline | `privacy.hero.title` | Short text |  | ≤ 60 chars | Admin |  |
| Opening line | `privacy.hero.lead` | Long text |  | ≤ 240 chars | Admin |  |

**The promises**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Last updated | `privacy.updated` | Date |  |  | Admin | Under the headline |
| Points | `privacy.points[]` | List (add, remove, reorder) |  |  | Admin | The list of promises |
| &nbsp;&nbsp;↳ Point | `privacy.points[].title` | Short text |  | ≤ 60 chars | Admin |  |
| &nbsp;&nbsp;↳ Explanation | `privacy.points[].text` | Long text |  | ≤ 320 chars | Admin |  |
| Who to contact about personal data | `privacy.contact` | Long text |  | ≤ 240 chars | Admin | At the end of the page |
| Data Protection Policy document | `privacy.policyResource` | Choice |  | from resources | Admin |  |

### Our story (`/studio/history/`)

The milestones of Lifespring Chapel and Nairobi Chapel Imara, and how they became one church. Drag them, or use Move up and Move down.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/about.json`
- **Preview:** `/about/#history`

**Introduction**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Heading | `about.history.title` | Short text |  | ≤ 40 chars | Admin, Editor |  |
| Introduction | `about.history.intro` | Long text |  | ≤ 600 chars | Admin, Editor |  |

- **Items:** Milestones (`about.history.milestones[]`); key `id`; add, remove (→ Recently removed); reorder by drag or Move up/down

**The milestone**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Title | `about.history.milestones[].title` | Short text | yes | ≤ 70 chars | Admin, Editor |  |
| Year | `about.history.milestones[].year` | Short text |  | ≤ 20 chars | Admin, Editor |  |
| Which church | `about.history.milestones[].lineage` | Choice |  | from lineages | Admin, Editor |  |
| Short summary | `about.history.milestones[].summary` | Long text |  | ≤ 240 chars | Admin, Editor |  |
| The story | `about.history.milestones[].body[]` | List (add, remove, reorder) |  | each: Long text | Admin, Editor |  |
| Photo | `about.history.milestones[].image` | Photo (cropped + compressed) or YouTube video |  | shape 3:2 | Admin, Editor |  |

### Giving (`/studio/giving/`)

How people give: each location’s paybill, the account words, the steps and the bank details. There are no online payments.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/give.json`, `src/data/locations.json`
- **Preview:** `/give/`

**Paybill for each location** (one per item)

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| M-Pesa paybill | `locations.branches[].give.paybill` | Short text |  | ≤ 10 chars; pattern `^[0-9]{5,8}$` | Admin, Editor | Give page and the branch page |

**M-Pesa**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Account number words | `give.mpesa.account` | Short text |  | ≤ 80 chars | Admin, Editor |  |
| Account help line | `give.mpesa.accountHelp` | Long text |  | ≤ 240 chars | Admin, Editor |  |
| The steps | `give.mpesa.steps[]` | List (add, remove, reorder) |  | each: Short text | Admin, Editor |  |

**Cheque or bank transfer**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Cheques payable to | `give.cheque.payee` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| Bank | `give.cheque.bank` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| Account number | `give.cheque.account` | Short text |  | ≤ 30 chars | Admin, Editor |  |

**Why we give**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Why we give | `give.why.body` | Long text |  | ≤ 800 chars | Admin, Editor |  |
| Verse reference | `give.why.verse.reference` | Short text |  | ≤ 40 chars | Admin, Editor |  |
| Verse text | `give.why.verse.text` | Long text |  | ≤ 400 chars | Admin, Editor |  |

**Questions about giving**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Questions | `give.faq[]` | List (add, remove, reorder) |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Question | `give.faq[].question` | Short text |  | ≤ 120 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ Answer | `give.faq[].answer` | Long text |  | ≤ 600 chars | Admin, Editor |  |

### Announcements & updates (`/studio/posts/`)

Announcements show on Home and the location pages. Ministry updates are short stories with photos; each gets its own page.

- **Who sees it:** Everyone
- **Edits:** `src/data/announcements.json`, `src/data/posts.json`
- **Preview:** `/news/{key}/`

- **Items:** Announcements (`announcements.announcements[]`), Ministry updates (`posts.posts[]`); key `id`; add, remove (→ Recently removed); search; filter by Location

**The post**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Title | `<group>[].title` | Short text | yes | ≤ 80 chars | Everyone |  |
| Web address | `<group>[].slug` | Web address part (a-z, 0-9, -), unique |  | only in posts.posts | Everyone |  |
| Summary | `<group>[].summary` | Long text |  | ≤ 220 chars; only in announcements.announcements | Everyone |  |
| Summary | `<group>[].text` | Long text |  | ≤ 220 chars; only in posts.posts | Everyone |  |
| Date | `<group>[].date` | Date | yes |  | Everyone |  |
| Publish | `<group>[].publishAt` | Publish now / at a date + time |  |  | Everyone |  |
| Location | `<group>[].branch` | Choice |  | from branchesAll | Everyone |  |
| Ministry | `<group>[].ministry` | Choice |  | from ministries | Everyone |  |
| Feature it (shows first) | `<group>[].featured` | Yes / no |  | only in announcements.announcements | Everyone |  |
| Photo or video | `<group>[].media` | Photo (cropped + compressed) or YouTube video |  | shape 3:2 | Everyone |  |
| Read-more link | `<group>[].link` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  | only in announcements.announcements | Everyone |  |

**The full story**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| The story | `<group>[].body[]` | Blocks: paragraph (rich text) · photo + caption · YouTube + title · pull quote + who said it |  |  | Everyone | The article page |

**Gallery** (only posts.posts)

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Photos | `<group>[].photos[]` | List (add, remove, reorder) |  | shape 4:3; each: Photo (cropped + compressed) or YouTube video | Everyone |  |

### Events (`/studio/events/`)

Add events one by one, or bring in a whole term at once from an Excel or CSV file.

- **Who sees it:** Admin, Editor, Branch editor, Ministry editor
- **Edits:** `src/data/events.json`
- **Preview:** `/events/`

- **Items:** Events (`events.events[]`); key `id`; add, remove (→ Recently removed); search; filter by Location; **import from Excel/CSV**

**The event**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Event name | `events.events[].title` | Short text | yes | ≤ 80 chars | Admin, Editor, Branch editor, Ministry editor |  |
| Starts | `events.events[].start` | Date + time (EAT, +03:00) | yes |  | Admin, Editor, Branch editor, Ministry editor |  |
| Ends | `events.events[].end` | Date + time (EAT, +03:00) |  |  | Admin, Editor, Branch editor, Ministry editor |  |
| Kind of event | `events.events[].type` | Choice |  | church / branch / ministry | Admin, Editor, Branch editor, Ministry editor |  |
| Location | `events.events[].branch` | Choice |  | from branchesAll | Admin, Editor, Branch editor, Ministry editor |  |
| Ministry | `events.events[].ministry` | Choice |  | from ministryKinds | Admin, Editor, Branch editor, Ministry editor |  |
| Venue | `events.events[].venue` | Short text |  | ≤ 80 chars | Admin, Editor, Branch editor, Ministry editor |  |
| Summary | `events.events[].summary` | Long text |  | ≤ 280 chars | Admin, Editor, Branch editor, Ministry editor |  |
| Photo or video | `events.events[].media` | Photo (cropped + compressed) or YouTube video |  | shape 3:2 | Admin, Editor, Branch editor, Ministry editor |  |
| Feature it on Home | `events.events[].featured` | Yes / no |  |  | Admin, Editor, Branch editor, Ministry editor |  |

### Ministries (`/studio/ministries/`)

Our care communities. Each one can share short updates; choose who may post them.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/ministries.json`
- **Preview:** `/ministries/`

- **Items:** Care communities (`ministries.ministries[]`); key `slug`; add, remove (→ Recently removed); reorder by drag or Move up/down

**The ministry**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Name | `ministries.ministries[].name` | Short text | yes | ≤ 40 chars | Admin, Editor |  |
| Short name for links | `ministries.ministries[].slug` | Web address part (a-z, 0-9, -), unique |  |  | Admin, Editor |  |
| Where it meets | `ministries.ministries[].branch` | Choice |  | from branchesAll | Admin, Editor |  |
| Who it’s for | `ministries.ministries[].forWho` | Short text |  | ≤ 80 chars | Admin, Editor |  |
| Summary | `ministries.ministries[].summary` | Long text |  | ≤ 240 chars | Admin, Editor |  |
| Photo | `ministries.ministries[].image` | Photo (cropped + compressed) or YouTube video |  | shape 4:3 | Admin, Editor |  |
| Show it first | `ministries.ministries[].featured` | Yes / no |  |  | Admin, Editor |  |

**Who may post updates**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| People | `ministries.ministries[].posters[]` | List (add, remove, reorder) |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Name | `ministries.ministries[].posters[].name` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| &nbsp;&nbsp;↳ At | `ministries.ministries[].posters[].branch` | Choice |  | from branchesAll | Admin, Editor |  |

### People (`/studio/people/`)

Pastors and elders. Nobody appears on the website until their photo and words are approved.

- **Who sees it:** Admin, Editor, Approver
- **Edits:** `src/data/people.json`
- **Preview:** `/about/our-people/`

- **Items:** Lead Pastors (`people.leadPastors[]`), Founding Pastors (`people.foundingPastors[]`), Elders (`people.elders[]`), Executive Pastors (`people.executivePastors[]`); key `id`; add, remove (→ Recently removed); reorder by drag or Move up/down

**The person**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Name as it should appear | `<group>[].name` | Short text | yes | ≤ 60 chars | Admin, Editor, Approver |  |
| Title | `<group>[].title` | Short text |  | ≤ 40 chars | Admin, Editor, Approver |  |
| Spouse | `<group>[].spouse` | Short text |  | ≤ 60 chars; only in people.leadPastors | Admin, Editor, Approver |  |
| Location | `<group>[].branch` | Choice |  | from branches; only in people.executivePastors | Admin, Editor, Approver |  |
| Also serves at | `<group>[].serves` | Several choices |  | from branches; only in people.leadPastors | Admin, Editor, Approver |  |
| Photo | `<group>[].photo` | Photo (cropped + compressed) or YouTube video |  | shape 4:5; photo only | Admin, Editor, Approver |  |
| A short word | `<group>[].word` | Long text |  | ≤ 240 chars | Admin, Editor, Approver | The card |
| Their full story | `<group>[].bio` | Long text |  | ≤ 2000 chars | Admin, Editor, Approver | Opens from the card |
| Approved to show on the website | `<group>[].approved` | Yes / no |  |  | Admin, Approver |  |

### Stories (`/studio/stories/`)

Testimonies of changed lives. Record the person’s permission before a story goes live.

- **Who sees it:** Admin, Editor, Branch editor, Approver
- **Edits:** `src/data/stories.json`
- **Preview:** `/stories/{key}/`

- **Items:** Stories (`stories.stories[]`); key `slug`; add, remove (→ Recently removed); search

**The story**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Title | `stories.stories[].title` | Short text | yes | ≤ 80 chars | Admin, Editor, Branch editor, Approver |  |
| Web address | `stories.stories[].slug` | Web address part (a-z, 0-9, -), unique |  |  | Admin, Editor, Branch editor, Approver |  |
| Kind of story | `stories.stories[].kind` | Choice |  | Testimony / Baptism / Answered prayer / Serving / Kids church | Admin, Editor, Branch editor, Approver |  |
| Summary | `stories.stories[].summary` | Long text |  | ≤ 220 chars | Admin, Editor, Branch editor, Approver |  |
| Date | `stories.stories[].date` | Date |  |  | Admin, Editor, Branch editor, Approver |  |
| Location | `stories.stories[].branch` | Choice |  | from branchesAll | Admin, Editor, Branch editor, Approver |  |
| Main photo or video | `stories.stories[].media` | Photo (cropped + compressed) or YouTube video |  | shape 3:2 | Admin, Editor, Branch editor, Approver |  |
| Feature it in the carousel | `stories.stories[].featured` | Yes / no |  |  | Admin, Editor, Branch editor, Approver |  |

**Permission**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| They gave permission to share this story | `stories.stories[].permission.given` | Yes / no | yes |  | Admin, Editor, Branch editor, Approver |  |
| Who gave it | `stories.stories[].permission.by` | Short text |  | ≤ 60 chars | Admin, Editor, Branch editor, Approver |  |
| When | `stories.stories[].permission.date` | Date |  |  | Admin, Editor, Branch editor, Approver |  |
| Approved to go live | `stories.stories[].approved` | Yes / no |  |  | Admin, Approver |  |

**The full story**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| The story | `stories.stories[].body[]` | Blocks: paragraph (rich text) · photo + caption · YouTube + title · pull quote + who said it |  |  | Admin, Editor, Branch editor, Approver | The article page |

**Gallery**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Photos | `stories.stories[].photos[]` | List (add, remove, reorder) |  | shape 4:3; each: Photo (cropped + compressed) or YouTube video | Admin, Editor, Branch editor, Approver |  |

### Resources (`/studio/resources/`)

Documents people can download: the Constitution, the Statement of Faith, policies.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/resources.json`
- **Preview:** `/about/resources/`

- **Items:** Documents (`resources.resources[]`); key `id`; add, remove (→ Recently removed); reorder by drag or Move up/down

**The document**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Title | `resources.resources[].title` | Short text | yes | ≤ 80 chars | Admin, Editor |  |
| Category | `resources.resources[].category` | Choice |  | Church documents / Policies / Teaching / Forms | Admin, Editor |  |
| Description | `resources.resources[].summary` | Long text |  | ≤ 240 chars | Admin, Editor |  |
| PDF file | `resources.resources[].file` | File (PDF) |  |  | Admin, Editor |  |

### Photos & media (`/studio/media/`)

Every photo on the website, where it is used, and the permission we have for it.

- **Who sees it:** Admin, Editor, Approver, Branch editor
- **Edits:** `studio` (Studio-only data)

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Per photo | `studio.media.<media value>` | Group |  |  | Admin, Editor, Approver, Branch editor |  |
| &nbsp;&nbsp;↳ Who is in it | `studio.media.<media value>.who` | Short text |  | ≤ 120 chars | Admin, Editor, Approver, Branch editor |  |
| &nbsp;&nbsp;↳ Everyone agreed | `studio.media.<media value>.permission` | Yes / no |  |  | Admin, Editor, Approver, Branch editor |  |
| &nbsp;&nbsp;↳ Children in it (never named) | `studio.media.<media value>.children` | Yes / no |  |  | Admin, Editor, Approver, Branch editor |  |

- **Computed:** where each picture is used (every media field in the data), original size and the compressed sizes.

### Theme of the year (`/studio/theme/`)

Each year’s theme brings its own colours. Pick them here: the preview updates as you go, and colours that are hard to read are blocked.

- **Who sees it:** Admin, Editor
- **Edits:** `src/data/theme.json`, `studio` (Studio-only data)
- **Preview:** `/`

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Year | `theme.year` | Number |  |  | Admin, Editor |  |
| Theme name | `theme.name` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| Tagline | `theme.tagline` | Short text |  | ≤ 60 chars | Admin, Editor |  |
| Theme picture | `theme.heroImage` | Photo (cropped + compressed) or YouTube video |  | shape 16:9; photo only | Admin, Editor |  |
| Accent colour | `theme.accent` | Short text |  | pattern `^#[0-9A-F]{6}$` | Admin, Editor | Main buttons; every text pair re-checked (≥ 4.5:1), unreadable pairs block saving |
| Deep colour | `theme.deep` | Short text |  | pattern `^#[0-9A-F]{6}$` | Admin, Editor |  |
| Sky colour | `theme.sky` | Short text |  | pattern `^#[0-9A-F]{6}$` | Admin, Editor |  |
| Switch on (date) | `studio.themeSchedule.date` | Date |  |  | Admin, Editor |  |
| Next theme name | `studio.themeSchedule.name` | Short text |  |  | Admin, Editor |  |
| Past themes | `studio.pastThemes[]` | List (add, remove, reorder) |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Year | `studio.pastThemes[].year` | Number |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Name | `studio.pastThemes[].name` | Short text |  |  | Admin, Editor |  |
| &nbsp;&nbsp;↳ Colours | `studio.pastThemes[].accent/deep/sky` | Short text |  |  | Admin, Editor |  |

### Users & roles (`/studio/users/`)

Who can sign in to the Studio and what each person can do.

- **Who sees it:** Admin
- **Edits:** `studio` (Studio-only data)

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Users | `studio.users[]` | List (add, remove, reorder) |  |  | Admin |  |
| &nbsp;&nbsp;↳ Name | `studio.users[].name` | Short text | yes |  | Admin |  |
| &nbsp;&nbsp;↳ Email | `studio.users[].email` | Short text |  |  | Admin |  |
| &nbsp;&nbsp;↳ Role | `studio.users[].role` | Choice |  | admin / editor / branch / ministry / approver | Admin |  |
| &nbsp;&nbsp;↳ Location scope | `studio.users[].branch` | Choice |  | from branches | Admin |  |
| &nbsp;&nbsp;↳ Ministry scope | `studio.users[].ministry` | Choice |  | from ministries | Admin |  |

### Settings (`/studio/settings/`)

Links used across the website, the cookie choices, and switches for going live.

- **Who sees it:** Admin
- **Edits:** `src/data/site.json`, `src/data/cookies.json`

**Links**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Connect card link (ChurchTrac) | `site.connectCardUrl` | Link (https://, tel:, mailto: or /page/; never WhatsApp) | yes |  | Admin | Get Connected (I’m New page) |
| "I’d like to serve" link | `site.cta.serve.href` | Link (https://, tel:, mailto: or /page/; never WhatsApp) |  |  | Admin |  |

**Cookie choices**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Policy last updated | `cookies.updated` | Date |  |  | Admin |  |
| Ask everyone again | `cookies.version` | Version counter |  |  | Admin |  |
| Categories | `cookies.settings.categories[]` | List (add, remove, reorder) |  | fixed items | Admin |  |
| &nbsp;&nbsp;↳ Name | `cookies.settings.categories[].title` | Short text |  | ≤ 40 chars | Admin |  |
| &nbsp;&nbsp;↳ What it means | `cookies.settings.categories[].text` | Long text |  | ≤ 240 chars | Admin |  |

**Going live**

| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |
|---|---|---|---|---|---|---|
| Let search engines find the website | `site.allowIndexing` | Yes / no |  |  | Admin |  |
| Show "Sample" labels on example content | `site.showSampleLabels` | Yes / no |  |  | Admin |  |

### Recently removed (`/studio/removed/`)

Anything removed in the last 30 days. Put it back with one click.

- **Who sees it:** Everyone

### History (`/studio/history-log/`)

Every saved change, newest first. Go back to any earlier version.

- **Who sees it:** Everyone
