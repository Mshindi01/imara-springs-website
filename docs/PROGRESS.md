# Progress

> Updated at the end of every phase. **Current: Part C1, the Studio prototype, first build done (2026-12-03). ⏸ Waiting for the client walkthrough (`docs/STUDIO_REVIEW.md`).**

## Done

### C1: save per section, Remove beside Edit, simpler fields (2026-12-03)
- **Save per section** (`studio/units.js`): the store keeps the last saved version beside the work (`store.savedData()`, `commit()`); every section (form sections, each collection item's sections, each Home section, Users, each photo's permission) shows **Changed, not saved yet**, marks its changed fields, and has its own **Save** button. The top **Save draft** is gone; a sticky **Save all sections** bar (with Undo all) appears at the bottom only while something isn't saved (Ctrl/⌘ + S = save all).
- **Remove beside Edit** in every list (asks, then saves at once → Recently removed). Moving items (lists, Home sections, pillars) and importing events also save at once.
- **No slugs typed:** the web-address fields are gone (posts, ministries, stories); the Studio makes them from the title until the first save, unique, and never changes them after.
- **Ministries:** `branch` → `branches` (checkboxes; none or all = the whole church; `ministryPlaces()` in `lib/data.mjs`, used by /ministries/, the ministry grid and the branch pages). Data migrated (all eight: all four locations).
- **Leaders** (the People screen's new name). **Stories:** no "kind of story". **Announcements:** no read-more link (field and `link` data removed).
- **Sermon resources:** PDF or Link only (Slides and Audio gone); picking a non-PDF file explains it isn't supported and to convert to PDF; a Link shows a link field (`showIf` in the field kit).
- **One ChurchTrac link:** `serveCta()` opens `site.connectCardUrl`; `cta.serve.href` removed (one `[CONFIRM]` fewer); `check.mjs` no longer limits ChurchTrac links to certain pages. Settings has one "ChurchTrac link" field.

### C1: two kinds of user, the activity log, no theme screen (2026-12-03)
- **Only two roles** (the church's decision): **Church editor** (everything: approvals, users, settings) and **Branch editor** (their own location: its page and its own announcements, updates, events and stories; the location choice is fixed to theirs). Removed: editor, ministry editor, approver, and the ministries' "who may post updates" list. Old drafts with an old role go back to sign-in.
- **Activity log** on Users & roles: every sign-in, save, removal, put-back and go-back with who (name, role, location), when, the screen and what changed; filter by person or action (`store.activity()`, latest 300). In C2: the audit_log table.
- **Theme of the year screen removed** (the colours stay as they are; `theme.json` and the build's theme.css are unchanged).
- **Fixed:** a location with link-less (hidden) social accounts couldn't be saved; an empty social link is now allowed (it simply doesn't show).
- Docs: C1/C2 prompts (roles, audit log, no theme editor), STUDIO_REVIEW, CLIENT_NOTES, ROADMAP, plan README; spec regenerated (22 screens).

### C1: screens for I'm New, Sermons and Privacy (2026-12-03)
- Three new form screens with live sketches: **I'm New page** (welcome, first-Sunday slides, connect card, nearest location), **Sermons page** (headline, card button words, the "Join us live" words) and **Privacy page** (Admin only: the promises, who to contact, the policy document). Every public page now has a Studio screen; Photos & media's "Used in" links to them. 23 screens in `docs/STUDIO_SPEC.md`.

### C1: clearer Dashboard and Photos & media (2026-12-03)
- **Dashboard:** "how the Studio works" in three steps; **your locations at a glance** (a bar per location: how many of its 8 page sections show, what it's waiting for, live now, Edit button); **things to do** grouped as To approve / To fill in / Coming up, each with why it matters and a button to the right screen; quick actions with a line each; recent changes link to their screen.
- **Photos & media:** counts at the top (placeholders still to replace, photos without permission, real photos, videos), a legend of what each kind means, filter buttons with counts, and on each card **"Used in"** links straight to the screen and item that uses it (`links.js`), a Permission box for real photos, and a plain note for placeholders and videos. Placeholder drawings stored as paths now count as placeholders, not photos.
- Found while doing this: the I'm New, Sermons and Privacy pages have no Studio screen yet; "Used in" says so honestly ("not in the Studio yet").

### C1: live previews on every screen (2026-12-03)
- After Dennis approved the Home example, every screen that edits the website got the **slim live sketch** (`preview.js` + `sketches.js`): the whole branch page for a location (hidden sections striped with the reason, replacing the "what's showing" panel), the pillar panel + circle, the history "Y", the announcement card + pop-up / the update's page, the event card, the ministry card, the person's card + full story (with "waiting for approval"), the story card + page (with "no permission recorded"), the resource row, the About page, the Give page (the location you're editing is picked), and Settings (where the links and cookie question show). The part being edited glows; on phones the sketch folds away behind "Show".

### C1: clearer screens + the first live preview (2026-12-03)
- **Footer "Staff" link** to `/studio/` (`site.json` `footer.staff`, `rel="nofollow"`); `check.mjs` allows only this link into the Studio.
- **Labels on every screen:** each field says **"On the website: …"** where it appears (schema `shows`); list buttons have words (**Up · Down · Remove**, icon-only on phones); a sticky **"You're editing: Screen › Item › Section › Field"** bar follows the focus.
- **Home: the first slim live preview** (`home-preview.js`): a sketch of the home page on the left, drawn from the draft as you type; the open section is outlined, the part you're typing into glows; click a section in the sketch to open it. Each section also says in one line what it is. On phones the sketch shows only the open section. **The example to approve before the other screens get previews.**
- **Fixed:** several screens were wider than a phone (long one-line titles and button rows in grids); the width test now measures against the real screen width.

### C1: the Studio prototype, first build (2026-12-03)
- **All 18 screens** at `/studio/` (sign in + dashboard, locations, pillars, home, announcements & updates, events, ministries, people, our story, stories, resources, giving, about, theme of the year, photos & media, users & roles, settings, recently removed + history), filled with the site's real data. Prototype bar + **Reset** on every page.
- **One schema** (`assets/js/studio/schema.js`) draws the forms and generates `docs/STUDIO_SPEC.md` (`npm run studio:spec`).
- **Field kit** (`form.js`): text, long text, safe rich text, number, date, date+time, choice, switch, link (checked; WhatsApp refused), Kenyan phone, web address, publish now/later, several choices, file, YouTube (thumbnail + title), media slot, "We're live", groups, lists (add, remove → Recently removed, Move up/down buttons + drag), blocks (paragraph · photo · YouTube · quote).
- **Photos:** crop locked to the slot's shape with a focal point and computer/phone previews (`crop.js`); **compression** in the browser (`compress.js`): resized to 2400/1600/800 (wide) or 1600/800, WebP (JPEG fallback), camera data/GPS dropped; "Original 4.2 MB → 310 KB" shown. Kept in IndexedDB.
- **Events import** (`importer.js`): CSV and **.xlsx without a library** (the browser's `DecompressionStream`), column matching, review table (errors, duplicates, past dates), add one or all ready rows (duplicates left out of "Add all").
- **Theme of the year:** colour pickers, live preview of Home in a frame, the build's contrast maths (`src/lib/color.mjs` copied to `assets/js/studio/color.js`); unreadable pairs block saving.
- **Drafts** (`store.js`): Save draft (Ctrl/⌘+S) with validation summary, Undo changes, History (version before each save, Go back), Recently removed (30 days, Put it back), "the website changed since your draft" note. **Roles** (mock): the sidebar and lists follow the role (branch editors see their own location).
- **Build/check:** `studio.css` bundle, `studio/seed.json`, `robots.txt` `Disallow: /studio/` (draft and launch), Studio pages noindex + out of the sitemap; `check.mjs` fails if a public page links to the Studio. The ChurchTrac rule now also allows the pillar action buttons (`/pillars/`, branch pages) and the Studio.
- **Verified:** build + check clean (52 pages); the public pages' HTML is unchanged apart from asset hashes (diffed against the previous build); every screen at 375/768/1280/1600 with no JS errors and no sideways scrolling; save → reload keeps the edit; WhatsApp link blocks saving; keyboard reorder keeps focus; remove → put back; CSV + .xlsx import; failing colours block saving; compression 3000×2000 PNG → 1600 WebP 43 KB.
- **Docs:** `docs/STUDIO_SPEC.md` (generated), `docs/STUDIO_REVIEW.md` (walkthrough, feedback, sign-off), CLAUDE.md §2, CLIENT_NOTES Update 13, PRIVACY §8.

### Final phase: going live (2026-12-02)
- **Polish (2026-12-03):** footer in the navbar's language (Our Locations · Get involved · About; no "led by" line); About "Who we are" full-width cards, values as cards with icons, Vision 2030 band; Home: "Announcements" only when there are announcements; Stories & Socials without stories = just socials; I'm New: newsletter removed ("Say hello" = the connect card).
- **Branch pages grow with their content** (2026-12-03): every section (map, pastors, sermons, ministries, happening, give…) and hero fact/button renders only when it has data; sermon links only list branches with sermons. Plus notes for SEO: branch pages are front doors (ROADMAP "Branch pages as front doors"); JSON-LD now has telephone + parentOrganization.
- **Contacts & giving (from the church's pamphlet):** phone per location (`locations.json` `phone`), M-Pesa paybill per location (`give.paybill`), cheque/bank details (`give.json` `cheque`), "Talk to us" list (`locations.json` `contacts`: the four locations, Kisima, CYDC). /give/ "Ways to give": **choose your location first** (chips), then its paybill (Copy) + M-Pesa steps; "Where your giving goes" removed. Branch give card + "How to give" modal. Shown as text only (CLAUDE.md rule 6). Only the four locations are listed (client decision, 2026-12-03).
- **Five pillars (Connect · Follow · Belong · Grow · Go)** from the client's documents, in the pamphlet style (strong blue uppercase words + grey subtitle, no colour dots) in the nav, on Home and on /pillars/. Circle: **points only** (no words on it; names stay for screen readers), computed for any number; centre = wordmark + subtitle. /pillars/: "Our Pillars and what they mean to us" above the circle; the active pillar's expanded panel beside it with **action buttons** (`pillars.json` `actions`, editable list; **all blank for now**: no links until Dennis adds the ChurchTrac links) and "Ways to take a next step".
- **Copy from the documents:** About "Who we are" (statement, rallying call, values, Vision 2030), history intro + the merger milestone (16 Nov 2025), I'm New Karibu welcome, care communities as the ministries, why we give + Nehemiah Project.
- **Sample labels off** (`site.json` `showSampleLabels: false`, `lib/samples.mjs`): no "Sample" chips/notes/text anywhere; sample entries stay until replaced (check.mjs lists how many per file). Link-less social accounts hidden.


### Stories & Socials (2026-12-02)
- **Story pages** in the full-page reading layout (`templates/story.mjs` → `renderArticle` from `templates/article.mjs`): media hero, blocks (paragraph · **pull quote** · image · YouTube), gallery. Published when `approved` (shared with permission) or a labelled `sample`. Built for MANY stories: the featured ones (`featured: true`, newest first, max 5) sit in a **carousel**, the rest are cards underneath (first 3, then "See more stories" opens the others; works without JS). 11 labelled samples (one full sample: /stories/sample-a-story-of-hope/).
- **Socials per location:** `locations.json` `branches[].social` only (**no church-wide accounts**, `site.json` `social` is empty); chips (swap) switch between the branches; each branch page has a **Follow {branch}** section, rendered only when it has accounts (`partials/social-buttons.mjs`); buttons share the row (1 = full width, 2 = halves, 3 = thirds); none = a note. The "latest posts" feed is **dropped** (Meta API work too much). Real: ImaraLIFE YouTube (@ImaraLIFEchapel); SyokimauLIFE (2) and NarokLIFE (3) are labelled samples without links; EmbakasiLIFE has none.


### Phase 2: history, people and teams (2026-12-02)
- **History timeline** (About → Our history): a horizontal "Y" (`partials/history-timeline.mjs`, `ui/timeline.js`). Lifespring Chapel (older: its line starts further left) and Nairobi Chapel Imara curve into one line at the merger: Imara Springs Life Chapel. The middle event is crisp, others greyish/faint; it opens on the most recent event; tap a faint one to centre it, the middle one opens its story modal. `about.json` `history.milestones` is in story order with `lineage` (lifespring · imara · merger · merged). 10 labelled samples, years `[CONFIRM]`. Without JS: a plain story list.
- **Profile modal** for every leader (`leaderCard`): "NAME – TITLE" + accent rule, word, bio, family on the left, a tall portrait on the right (photo band on top on phones). Cards say "View profile".
- **Founding Pastors** (`people.json` `foundingPastors`, 2 samples) beside the Lead Pastors on one row on Our People.
- **Branch teams:** no individual profiles at branch level. Lead pastors who serve there stay as cards; **Advisory** and **Pastorate** are wide team photos (`locations.json` `teams`, `partials/team-card.mjs`); tapping opens a wide modal (photo across the top, team name, a line, who's who with roles). Individual executive-pastor cards are gone from branch pages (still on Our People).
- Also this round: events open in modals (no event pages); ministry panel beside the card; colour logos with white lettering in the hero and footer; long modals scroll with a pinned close button.


### Phase 1 changes (2026-12-01, the client's list via Dennis)
- **Nav:** "Our Locations".
- **Home hero:** the stacked logo (white, centred) replaces the eyebrow; the header logo fades out while it is on screen and returns on scroll (`ui/header.js` `heroLogo()`).
- **Tagline fixed:** it no longer flashes; the logo lettering writes on **letter by letter** (the cached SVG is inlined; `motion/write-on.js`).
- **Cookie prompt + /cookies/ + privacy rewrite:** `partials/consent.mjs`, `ui/consent.js`, `ui/consent-state.js` (`localStorage` "imara-consent", versioned); a footer "Cookie settings" button; `privacy.json` points rewritten; `check.mjs` fails on YouTube/Google iframes or YouTube images in built HTML.
- **Media = photo or YouTube** (`partials/media.mjs` + `ui/bg-video.js`): a silent, looping, captionless background video after consent (pause button, off-screen pause, never with reduced motion), else our own thumbnail. Home hero, page heroes (`backdrop`, branch `heroMedia`), I'm New, pillar photos, story tiles, articles, metrics. `npm run thumbs` scans every YouTube link → `images/video/`. **Sample:** the home hero uses the CULTURAL SUNDAY video.
- **Metrics "Numbers speak"** (below the pillars): media background, statement, glass cards; **500+ lives given to Christ**; digits roll in (`motion/count-up.js`). 1/2/3 items lay out by themselves.
- **"I'd like to serve"** (`partials/serve-cta.mjs`): home ministries + `/ministries/`; a "coming soon" note until the ChurchTrac link is set.
- **Articles** `/news/<slug>/` (`templates/article.mjs`, `lib/data.mjs` `articles()`): media hero, blocks (paragraph · image · YouTube), gallery (lightbox). One sample: the youth update.
- **Announcement cards** with photos or YouTube (thumbnail + play badge → article; or a facade), "Read more"; the featured card uses a container query.
- **Ministry calendar reel** (`partials/calendar-reel.mjs`, `ui/calendar-reel.js`): this month on a line, far cards faint, tap to centre, month arrows, "View full calendar" modal with location chips; "Coming up in January" while December is empty. Four more labelled sample January events.
- **Sermon resources** (`partials/sermon-resources.mjs`): "Resources (n)" → modal → tap for description + Download. Sample: CULTURAL SUNDAY with a generated sample PDF.
- **CMS plan** written up (ROADMAP "Phase 1 requests", LATER_CPANEL, PART_C_DECISIONS #11–12): photo-or-video slots, crop preview on every upload, Excel event import with review, block-editor articles, metrics, sermon resources.


### Round 3: leader modal, branch rows (2026-11-23)
- **Leader modal is visual:** the photo fills the top ~65%; below it only the **word of encouragement** (plain text, no drop cap), signed with name and title (· branch for executive pastors). No story in the modal; `bio` stays in `people.json` for later. The green quote panel is gone. Without JS the card shows the whole word.
- Fixed: the dialog module lazy-loads on `[data-dialog-trigger]` too (leader cards have no inline fallback any more).
- **Branch pages:** the lead pastor (when one serves there) on one row, the executive pastors on their own row underneath.
- **Home: newsletter section removed.** The page closes on the **Get Connected** call to action (→ I'm New, which already has the newsletter form). `home-newsletter.mjs` deleted; the home page no longer loads the `forms` module.
- **Sample lead pastor at ImaraLIFE is Pst Muthengi** (was Pst Aluma; still `[CONFIRM]`).
- **Sermon thumbnails, self-hosted:** `npm run thumbs` (`tools/build-thumbs.mjs`) downloads each sermon's YouTube thumbnail once into `src/assets/images/sermons/<id>.jpg` (960px, via Pillow when installed); `videoFacade` shows it when present. The page still contacts YouTube only when someone presses play (verified: 0 third-party requests). Run it after adding sermons to `locations.json`.


### Round 2: sermons, live services, lead pastor order (2026-11-23)
- **Lead pastors:** always **Pst Muthengi, then Pst Aluma** (`site.json`, `people.json`, page descriptions, CLAUDE.md).
- **"Watch" → "Sermons":** nav, footer and links now go to **`/sermons/`**; `/watch/` redirects (301) via `site.json` `redirects` → generated `dist/_redirects` (Netlify), also honoured by `tools/serve.mjs`.
- **ImaraLIFE sermons:** the first real message, "CULTURAL SUNDAY" (`6Sx2WvWeSMI`; title and channel read from YouTube's oEmbed), and the channel link **@ImaraLIFEchapel**.
- **Live services:** each branch has `live: { url, title }` in `locations.json` (the CMS field in Part C). When the link is set, the branch page shows a **border-to-border 16:9 live player** under the hero (LIVE badge, title, "Join live", "Watch on YouTube"), a "Join live" button in the hero, and the **Sermons page** gets a "Join us live" card for that branch. Empty link → none of it renders. Any YouTube link form works (`lib/youtube.mjs`). Placeholder: ImaraLIFE has a **Sample** live link (its sermon video) so the layout can be seen.
- **No autoplay (decided by Dennis, 2026-11-23):** the live player is always click-to-load. Nothing loads from YouTube until someone presses "Join live", which starts the stream with sound. The muted-autoplay option was removed entirely.
- **YouTube facts checked:** live streams embed with the normal `/embed/VIDEO_ID` player; muted autoplay works (`autoplay=1&mute=1`; browsers allow it only muted); the channel must keep "Allow embedding" on; age-restricted streams don't play off YouTube; live chat is YouTube-only. The "whatever is live on the channel" URL (`live_stream?channel=`) isn't officially documented, so we store the specific live link.
- New token `--live: #D62828` (the LIVE badge only; white 5.0:1).


### Round 1 adjustments (2026-11-23, Dennis's list)
- **Logo:** `tools/build-logos.mjs` (`npm run logos`) turns the brand kit SVGs (365 KB each: Illustrator's embedded PGF data) into tiny CSS-coloured paths (`partials/logo.mjs`; long logo 6 KB, icon 1 KB) + standalone and white SVGs in `assets/images/logo/`. Header: long, full colour; mobile menu + footer: white; favicon: the icon; OG card rebuilt from the logo (quantised to 99 KB; `build-og.mjs` now does this when Pillow is installed); JSON-LD `logo`. `style/` is gitignored (23 MB); only the outputs are committed.
- **Colours = the logo:** `--blue #375BA8`, `--sky #25B4E5`, `--accent #9DCB3B` exactly; `--deep`, `--blue-700`, `--green-700`, `--teal` and the tints are same-hue shades (DESIGN_SYSTEM §1). Fixed `--logo-*` tokens keep the logo exact whatever the yearly theme does. All 16 contrast pairs pass.
- **Fonts = the logo:** the brand kit's lettering is outlined (no font names inside), so it was identified by eye: Montserrat ExtraBold/Light for "IS"/"LIFE CHAPEL", and **Covered By Your Grace** for "FERVENT | FAITHFUL | FEARLESS" (a near-exact match among 12 handwriting fonts compared). Headlines are now Montserrat 800 (Source Serif 4 removed); accents use Covered By Your Grace (Pinyon Script removed). Fonts 192 KB → 57 KB. The tagline itself is the **logo artwork** (`partials/tagline.mjs`), writing on word by word.
- **Hero:** the ways-in strip is off (`home.json` `"visible": false`); taller hero, text sits low, and the overlay is clear at the top so the photo shows. The hero is still the placeholder image (`images/placeholders/hero.svg`); no video.
- **Blur behind open menus:** `.nav-scrim` under the sticky header (backdrop-filter blur, 250ms), `html.nav-open` from `ui/header.js`.
- **Our People:** Lead Pastors → Elders → Executive Pastors. `people.json` now has `leadPastors` · `elders` · `executivePastors` (title, short `word`, full `bio`, `branch` / `serves`). `leaderCard()`: the whole card opens a story modal (no JS: the story shows inline). Clearly-labelled **Sample** cards show the layout; the lead pastors keep their real names with placeholder text. A soft logo icon stands in for photos.
- **Branch pages:** "Your pastors" shows "Lead Pastor at {branch}" **only** when a lead pastor's `serves` lists the branch (example: Pst Muthengi at ImaraLIFE, `[CONFIRM]`), with the Executive Pastors on their own row underneath, never side by side (`branchLeaders()` in `lib/data.mjs`). `locations.json` `pastors` is removed; `check.mjs` flags it if it comes back.
- **Ministries by location:** each ministry has `branch` (a slug or `all`) and `kind`; sample entries are labelled. `/ministries/` shows location tags and location filter chips; each branch page lists "Ministries at {branch}" from the same entries.
- **Verified:** build + check clean; Lighthouse mobile 99–100 performance, 100 accessibility (home, our-people, ministries, locations/imara), CLS 0; keyboard (card → modal → Esc returns focus), no-JS (stories inline, tagline visible), 375 and 1280px.
- **Ministry updates (placeholder):** `posts.json` (2 samples) + `postCard()` (text, 1–2 photos, click-to-load YouTube) on `/ministries/` (filtered by the same chips) and the branch page. The real feature is planned for Part C (ROADMAP "Ministry updates", PART_C_DECISIONS #9).


### A6: Polish & client review kit (2026-11-11)
- **Motion pass** (DESIGN_SYSTEM §5 "Tuned values"): read-out now finishes within 1.6s per element (stagger capped at 1.0s + 600ms per word; it was up to 2.2s). Everything else checked against §5: no linear fades (only the timer arc and slow decorative rotations are linear, on purpose), reveals/read-outs/write-ons run once, transitions don't shift layout.
- **Accessibility** (`docs/A11Y_REPORT.md`): **axe 0 violations on all 17 page types**. Fixed: duplicate landmark names (carousels), scrollable regions without focus (carousel track, sermon row), the styleguide log contrast, the header at 320px, About tabs wrapping on phones. 200% zoom and 320px reflow pass everywhere.
- **Performance:**
  - **Fonts:** trimmed with fonttools (`tools/subset-fonts.py`): variable axes limited to the weights in use (Source Serif 4 600–800 / opsz 16–60, Montserrat 400–700), Latin only. Total 254 → 193 KB; the preloaded serif is 122 → 78 KB. Still 2 preloads.
  - **Metric-matched fallbacks** (Georgia/Arial with `size-adjust` and ascent/descent overrides) so nothing re-wraps when fonts arrive.
  - **First section** always renders normally (content-visibility caused the 404's 0.11 CLS).
  - **Images:** no `cwebp`/`avifenc` here, so no `tools/images.mjs`. `docs/IMAGES.md` gives the Squoosh workflow, and photos with `widths` render as `<picture>` (AVIF → WebP → JPEG) with `srcset`/`sizes` and intrinsic size (tested with throwaway files, then removed).
- **SEO:** one JSON-LD `@graph` per page from `partials/head.mjs`: the site-wide `Church` (`@id <site>/#church`), an automatic `BreadcrumbList` from the route + page titles (the build now resolves every page's meta first and passes `ctx.titles`), plus the page's own nodes (`Church` + `Place` per branch once the address is known; `Event` per real event, never for samples). Unique titles/descriptions, canonical via `absoluteUrl()` (respects `basePath` and `URL`/custom domain), OG/Twitter image, sitemap, robots (draft: disallow + noindex until `allowIndexing`).
- **Theme of the year:** `docs/THEME_OF_THE_YEAR.md`, two example themes in `docs/theme-examples/` (Sunrise, River), both passing all 16 contrast pairs, with Home + pillars screenshots for each and the current theme. `THEME_FILE=<file>` previews a theme in `build` and `check` without editing `theme.json`.
- **Client kit:** `docs/CLIENT_NOTES.md` ("Start here"), `docs/FEEDBACK_TEMPLATE.md`, `docs/QUESTIONS_FOR_THE_CHURCH.md` (the whole `[CONFIRM]` register in plain language), `docs/PART_C_DECISIONS.md`.
- **`site.reviewBanner`** (`enabled: false`): a slim "Draft preview: share your feedback" bar above the header; set `href` to a form or `mailto:` to add a "Send feedback" link.

**Lighthouse mobile (final, every page type):**

| Page | Perf | A11y | Best practices | SEO* | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 97 | 100 | 100 | 69 | 2.4 s | 2 ms | 0.008 |
| `/pillars/` | 97 | 100 | 100 | 69 | 2.5 s | 0 ms | 0.009 |
| `/locations/` | 98 | 100 | 100 | 69 | 2.3 s | 0 ms | 0.000 |
| `/locations/imara/` | 98 | 100 | 100 | 69 | 2.3 s | 0 ms | 0.000 |
| `/watch/` | 98 | 100 | 100 | 69 | 2.3 s | 0 ms | 0.000 |
| `/im-new/` | 97 | 100 | 100 | 69 | 2.3 s | 0 ms | 0.017 |
| `/give/` | 97 | 100 | 100 | 66 | 2.4 s | 0 ms | 0.000 |
| `/about/` | 98 | 100 | 100 | 66 | 2.3 s | 0 ms | 0.000 |
| `/about/our-people/` | 98 | 100 | 100 | 66 | 2.3 s | 0 ms | 0.000 |
| `/about/resources/` | 98 | 100 | 100 | 66 | 2.3 s | 0 ms | 0.000 |
| `/ministries/` | 98 | 100 | 100 | 69 | 2.3 s | 0 ms | 0.000 |
| `/events/` | 98 | 100 | 100 | 66 | 2.3 s | 0 ms | 0.000 |
| `/events/sample-youth-night/` | 98 | 100 | 100 | 66 | 2.3 s | 0 ms | 0.000 |
| `/stories/` | 98 | 100 | 100 | 66 | 2.3 s | 0 ms | 0.000 |
| `/privacy/` | 98 | 100 | 100 | 66 | 2.3 s | 0 ms | 0.000 |
| `/404.html` | 95 | 100 | 100 | 63 | 2.1 s | 0 ms | 0.111 → 0 after the fix |

*SEO is lowered only by the deliberate draft `noindex` (`site.allowIndexing: false`); the only failing SEO audit is "page is blocked from indexing".

**Page weight** (gzipped HTML + CSS + JS, counting every module the page may load; target < 150 KB):

| Page | HTML | CSS | JS | Total (gzip, KB) |
|---|---:|---:|---:|---:|
| `/styleguide/` | 13.3 | 16.2 | 23.5 | **52.9** |
| `/` | 8.0 | 16.2 | 20.7 | **44.9** |
| `/pillars/` | 6.7 | 16.2 | 20.6 | **43.5** |
| `/im-new/` | 5.5 | 16.2 | 15.1 | **36.7** |
| `/about/` | 4.3 | 16.2 | 10.3 | **30.8** |
| `/locations/syokimau/` | 5.2 | 16.2 | 9.1 | **30.5** |
| `/ministries/` | 5.0 | 16.2 | 9.3 | **30.5** |
| `/locations/embakasi/` | 5.2 | 16.2 | 9.1 | **30.4** |
| `/locations/narok/` | 5.2 | 16.2 | 9.1 | **30.4** |
| `/locations/imara/` | 5.1 | 16.2 | 9.1 | **30.4** |
| `/events/` | 4.7 | 16.2 | 8.7 | **29.6** |
| `/privacy/` | 4.6 | 16.2 | 7.5 | **28.3** |
| `/about/our-people/` | 3.9 | 16.2 | 8.2 | **28.2** |
| `/give/` | 4.6 | 16.2 | 7.5 | **28.2** |
| `/stories/` | 4.2 | 16.2 | 7.5 | **27.8** |
| `/locations/` | 4.1 | 16.2 | 7.5 | **27.7** |
| `/events/sample-church-gathering/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/events/sample-women-morning/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/events/sample-men-gathering/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/events/sample-couples-evening/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/events/sample-embakasi-event/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/events/sample-syokimau-event/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/events/sample-narok-event/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/watch/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/events/sample-youth-night/` | 4.0 | 16.2 | 7.5 | **27.6** |
| `/about/resources/` | 3.8 | 16.2 | 7.5 | **27.4** |
| `/404.html` | 3.6 | 16.2 | 4.5 | **24.3** |

Fonts (WOFF2, already compressed): montserrat.woff2 32.0 KB · pinyon-script.woff2 36.8 KB · source-serif-4-italic-500.woff2 44.2 KB · source-serif-4-roman.woff2 75.8 KB

### A5: I'm New, Give, About, Our People, Resources, Ministries, Events, Stories, Privacy (2026-11-11)
- **`/im-new/`** (the only page with the ChurchTrac link; no "New here?" band): read-out "You're welcome here.", the church-wide welcome (`[Draft]`), *— Your Imara Springs family* writing itself on, a large circle photo placeholder labelled "The church family together on a Sunday" (placeholders can now carry a centred label: `"center": true`), Get Connected (→ #connect) · Find a location. **Your first Sunday:** our carousel in fade mode, four layouts (Arrive: short full-width photo + overlay · Worship: text left · Kids: photo left · Get connected: deep, "Fill in the connect card" ↗ new tab, `rel="noopener"`, hidden "opens in a new tab"). **#connect:** the deep ChurchTrac card + "Get the welcome emails" (newsletter form; "coming soon" on submit, nothing sent). "Find your nearest location" strip.
- **`/give/`:** hero, Why we give (split; pastors' write-up + 2 Cor 9:7 pending), Where your giving goes (4 cards), Finance Policy card, Ways to give → "Choose your location" (4 branch buttons → `/locations/<slug>/#give`), FAQ (`<details>`, answers pending). No providers, paybills or forms.
- **`/about/`:** tabs History · Vision & Mission · Statement of Faith; `/about/#history`, `#vision`, `#faith` open the right tab (tabs can now take an `anchor`). History is a carousel timeline once milestones exist; Vision & Mission are two big cards (vision reads out); Faith = summary + the PDF card. "More about us" cards. **Tabs no longer shift the layout:** with JS the tabbed state applies in CSS from the first paint (About CLS 0.35 → 0, performance 77 → 97).
- **`/about/our-people/`:** only `approved: true` people render. The lead pastors are named in a sentence (public already) with a "photos and bios coming soon" note; the Pastorate (cards; a bio opens in a `<dialog>`, inline without JS; spouses; "Executive Pastor" tag) and Elders (simpler grid) show "coming soon" lines while empty.
- **`/about/resources/`:** the four documents ("Document coming soon" until a PDF is added).
- **`/ministries/`:** featured carousel, all-ministries grid (who it's for · when it meets, "coming soon"), ministry calendar (next 8 `type: "ministry"` events, by month). Suggested list tagged "To be confirmed".
- **`/events/`** + **`/events/<id>/`** (`templates/event.mjs`): featured first, upcoming by month, filter chips All · each branch · Ministries (church-wide events show under every branch; empty months hide; without JS every event shows). Event pages: date, time, branch/venue, description, **Add to calendar** (an `.ics` written at build time: `src/lib/ics.mjs`; generated pages can now ship extra files via `files`). **`events.json` has 8 sample events** (all `"sample": true`, titled "Sample event: …", flagged on the page) so the calendar can be reviewed; no JSON-LD for sample events.
- **`/stories/`** + **`templates/story.mjs`** (approved stories only): featured + cards (a "first stories are on their way" note while empty), platform cards (YouTube · Instagram · Facebook, "Link coming soon"), and the feed area (a note until the accounts are linked; it will be a click-to-load embed).
- **`/privacy/`:** plain-language points (nothing collected, no cookies/tracking, click-to-load embeds, forms not connected, ChurchTrac connect card, photos with permission), rights under the Kenya Data Protection Act 2019, the Data Protection Policy card, a contact `[CONFIRM]`. **404:** "Looks like you've wandered off the path." + Home · Locations · Get Connected.
- `plannedRoutes()` is now empty: every internal link points at a built page. `.page-anchored` (layout.css) replaces the A4 per-page fix for deep-linked pages (branches, pillars, I'm New, Give, About). New icons: `arrow-down`, `mail-open`. The dev server serves `.ics` as `text/calendar`.
- **Verified in headless Chrome:** 375 / 768 / 1280 / 1600px with no horizontal overflow on all 11 page types (About's tabs wrap on phones); carousel by buttons and arrow keys; form message; ChurchTrac links (new tab, noopener, hidden note) only on `/im-new/` (`check`); About deep links; events filters (Narok → 5 incl. church-wide; Ministries → 4); JS off (carousel = scroll row, tabs stacked, all events, form button disabled); reduced motion (no hidden text). **Lighthouse mobile: I'm New 97, Give 95, About 97, Our People 97, Resources 97, Ministries 97, Events 97, an event page 97, Stories 97, Privacy 97, 404 95, Home 96–97; accessibility 100 and best practices 100 on every one.**

### A4: Pillars, Locations (+ branch pages) & Watch (2026-11-11)
- **`/pillars/`:** the page-size circle (left on desktop; the text stays first in reading order) + eyebrow, read-out "Four steps. One journey.", intro and "The circle turns slowly on its own until you choose a pillar." (shown only with JS and motion on). Three dashed circles with coloured dots drift at the page edges (`motion/drift.js`: one rAF loop, ~20–26s wander + scroll parallax clamped to ±20px, positions measured on load/resize, stops off-screen, still under reduced motion).
- **Detail area** (`partials/pillar-detail.mjs` + `ui/pillar-details.js`): heading "Connect: *Find your people.*" (the tagline writes on), summary, the pastors' write-up when confirmed, Scripture (a "verse coming soon" line until confirmed), 3 "ways to take this step" cards with dashed-circle bullets in the pillar colour, a round 4-photo gallery opening our own `<dialog>` lightbox (`ui/lightbox.js`: ←/→, counter, backdrop/Esc close, focus returns), and a pill-shaped deep CTA band with Get Connected. With JS the four articles share one grid cell, so the area keeps the tallest height and never jumps; swaps crossfade (700ms, `--ease-in-out`, + 8px rise). Inactive pillars are hidden + `inert`. Hovering or tabbing through the details holds the circle's timer (new `pillarhold` event).
- **Deep links** `#connect` … select that pillar and stop auto-advance; a person's pick updates the hash with `history.replaceState`. **JS off:** four stacked sections with anchors + the pillar list.
- **`/locations/`:** a new shared inner-page hero (`partials/page-hero.mjs`: deep gradient, slow dashed orbit, breadcrumbs, read-out h1, facts, buttons; no image, so it paints instantly), the 4 branch cards ("Visit <branch> →", next service time or "coming soon"), then Kisima ↗ and Compassion.
- **Branch pages** (`src/templates/location.mjs` → 4 pages from `locations.json`): hero (welcome, or a `[Draft]` line until the pastors' welcome arrives) + facts (Sunday services · venue) + buttons (Get directions only once the link is known · Watch sermons → `#sermons` · Give to <branch> → `#give`) · Find us (map facade) · Your pastors ("coming soon" note while empty) · `#sermons` (3 click-to-load facades + "Watch on YouTube ↗" once the channel is known) · Dream Team (**not rendered at all when empty**; tested by filling one branch, then restored) · Happening at <branch> (announcements for that branch + church-wide) · `#give` (deep gradient card; **Give now** opens a small "Online giving is coming soon. You can give at any Sunday service." dialog; without JS that sentence shows inline instead) · "New here?". Breadcrumbs, per-branch meta, JSON-LD `Church` (+ `Place`/address once confirmed) and `BreadcrumbList`.
- **`/watch/`:** read-out "Choose your branch to watch the latest message", "Each branch shares its own Sunday messages.", 4 large branch cards with a play badge → `/locations/<slug>/#sermons`.
- New: `partials/dialog.mjs` (`modal`, `lightbox`), `ui/dialog.js`, `src/data/watch.json`, page copy in `pillars.json` (`page`) and `locations.json` (`page`, `branchPage`). `locationCard` gained `more` / `href` / `badge`. Built routes removed from `plannedRoutes()`.
- **Deep-linked pages render every section normally:** `content-visibility: auto` made `#give` land ~230px off (sections changed height after the jump), so branch pages and `/pillars/` opt out (`bodyClass`). Anchors now land exactly under the sticky header.
- **Verified in headless Chrome:** 375 / 768 / 1280 / 1600px with no horizontal overflow; crossfade mid-swap; deep links (`/pillars/#belong`, `#grow`, `#sermons`, `#give`); keyboard (arrow + Enter on the dots → hash, announcement, details swap; hidden pillars out of the tab order); lightbox; Give dialog; JS off; reduced motion (no auto-advance, no drift, instant swaps). **Lighthouse mobile: `/pillars/` 96, a branch page 97, `/locations/` 97, `/watch/` 97 performance; accessibility 100 and best practices 100 on all four** (SEO only lowered by the draft `noindex`).

### A3: Home (2026-11-11)
- **Data-driven:** `src/data/home.json` → `meta` + an ordered `sections` list (`id`, `visible`, copy, image refs). Reorder or hide a section by editing JSON. Each section is a partial in `src/partials/sections/home-*.mjs`; `src/pages/index.page.mjs` maps ids to partials (unknown ids fail the build). The A1 coming-soon page and its CSS are gone.
- **Sections (CONTENT §3):** hero (theme-of-year photo settling 1.1 → 1.0 over 1.6s, read-out headline, write-on tagline + flourish) · ways-in cards overlapping the hero (stagger) · Join us this Sunday (branch chips crossfade the times card; all four cards show without JS) · pillars (home circle + Take your next step) · "New here?" band right after it (the layout's band is off on Home) · What's happening (featured first, "Sample" tags) · Missed Sunday? (branch buttons → `/locations/<slug>/#sermons`, no videos) · ministries carousel (the suggested list tagged "To be confirmed" until `ministries.json` is filled) · locations (4 cards, a swipeable row on phones, + Kisima ↗ and Compassion "website coming soon") · stories (intro + 6 tiles) · newsletter ("Coming soon: we're setting up our newsletter", no request) · big CTA. Footer from the layout.
- **SEO/share:** `npm run og` renders the branded 1200×630 share image with headless Chrome (`tools/build-og.mjs`, committed PNG); `og:image` + `twitter:card` on every page; JSON-LD `Church` on Home (name, url, description, slogan, image; `logo` and `sameAs` added once confirmed). Page `meta` may now be a function of the build context.
- **Rules:** every Get Connected → `/im-new/`; `check` now fails if a ChurchTrac link appears on any page other than `/im-new/`.
- **Performance work:** modules for below-the-fold components (pillar circle, carousel, chips, forms, facades, tabs) load only when they near the viewport; `content-visibility: auto` on sections; the reveal "hidden" selectors were rewritten so the browser doesn't test every element.
- **Verified in headless Chrome:** 375 / 768 / 1280 / 1600px with no horizontal overflow; every section ≤ about one viewport at 1280×900; chips swap; newsletter message; Get Connected links; no ChurchTrac on Home; JS off: everything readable (four Sunday cards stacked, the pillars list); reduced motion: nothing hidden, no auto-advance, pause control hidden. **Lighthouse mobile on `/`: performance 92 / 92 / 97 over three runs, accessibility 100, best practices 100** (SEO is lowered only by the intentional draft `noindex`).

### A2: Design system, own motion library & the pillars circle (2026-11-11)
- **Partials:** `header` + `nav-mega` (Locations · Our Pillars · About mega-panels; a full-screen deep mobile menu as a modal `<dialog>`), `footer` (deep; its `#footer-nav` is the no-JS fallback for the Menu button), `button` (primary · secondary · outline · on-dark · outline-on-dark · ghost, `arrowLink`, `eyebrow`), `hero` (read-out headline, write-on tagline, overlapping ways-in cards), `split` (Willow), `new-here-band`, `cta-band`, `cards` (announcement + featured, ministry, location, Kisima/Compassion stand-out ↗, person with role tag + spouse, resource, story), `ui` (chips `aria-pressed`, tabs, `<details>` FAQ, breadcrumbs), `forms` (field + the not-connected newsletter form), `video-facade`, `map-facade`, `carousel`, `pillar-circle`, `script-line`, `word-reveal`, `figure`. The layout now adds header, "New here?" band (not on `/im-new/`) and footer; `meta.chrome: false` keeps the A1 coming-soon Home minimal.
- **Motion modules** (`src/assets/js/motion/`, no dependencies): `tokens.js` (reads the CSS easing/duration tokens, cubic-bezier evaluator), `reveal.js`, `read-out.js` (word or line mode, ≤ 1.6s, once at 35% visible; resize re-measures lines without re-animating), `write-on.js` (see below), `crossfade.js`. **UI modules** (`ui/`): `header`, `carousel` (slide: eased 700ms rAF scroll over native scroll-snap; fade: crossfade + swipe; dots widen; counter; keys; no autoplay), `pillar-circle`, `tabs`, `chips`, `facade`, `forms`, `styleguide`.
- **Write-on:** measures each rendered line (Range rects + a zero-size baseline probe), redraws it as SVG text and reveals it through a mask made of two slanted sine-wave strokes: a crisp "pen" pass (≈ ¾ em per stroke, leaning 22° like the script) and a soft "fill" pass trailing 15% behind. Letters appear as diagonal ink strokes, not a wipe. Multi-line phrases work (the pillar taglines wrap). Then the real text takes over (reflows, selectable); the optional flourish stays and follows resizes. Fallback: a clip-path wipe.
- **Pillars circle:** photo ring (two layers, 1.2s dissolve), white centre, dashed orbit (120s turn), four dot buttons N/E/S/W with hover/focus labels; 8s auto-advance driven by the progress-arc animation itself; centre out 300ms → in 700ms (rise + un-blur) + tagline write-on; dots grow with `--ease-spring`. Pauses on hover/focus/hidden tab/off-screen; stops on a pick; Pause/Play; arrow keys/Home/End; `aria-live` only on user picks; `page` variant emits `pillarchange` and follows `#slug`. No JS: static circle + the four pillars as links.
- **`/styleguide/`** (noindex, not in the sitemap): palette + the contrast table (computed at build), type incl. Pinyon at 26/32/40/56px, buttons, header notes, hero + ways in, sections, all cards, chips/tabs/FAQ/breadcrumbs, carousels (slide + fade), facades (demo + "coming soon" states), forms, the motion lab (replay read-out, write-on, reveal, crossfade) and both circle sizes, plus a Reduce motion switch.
- **Verified in headless Chrome** (DevTools protocol, ad hoc): 375 / 768 / 1280 / 1600px without horizontal overflow; write-on filmstrip; pillars auto-advance (Connect → Follow at 8s); keyboard: arrows + Enter on the dots (announces, emits `pillarchange`, stops auto-advance), tabs, chips filter, form validation + "nothing sent" message, facade (no iframe, no third-party request), fade carousel, mega-menu, mobile dialog; reduced motion (OS and toggle): nothing hidden, no auto-advance; JS off: everything visible. **Lighthouse (mobile) on `/styleguide/`: performance 91, accessibility 100, best practices 100** (SEO 69 only because it is deliberately noindex).
- **Tools:** `check.mjs` now treats links to pages planned for A3–A5 (`plannedRoutes()` in `tools/lib/shared.mjs`) as a note instead of an error; remove entries as pages land. `serve.mjs` gzips text like Netlify. Colour maths moved to `src/lib/color.mjs` (shared by the check and the styleguide); 16 contrast pairs now (+ white on green-700, green-700 on leaf-50).

### Decisions and deviations in A2
- **Read-out accessibility:** instead of an `aria-label` on the container (not allowed on `<p>`), the original text is kept once as a `.sr-only` copy and the animated words are `aria-hidden`. Works for any element.
- **Hidden-until-animated content is safe:** hidden states apply only under `html.js:not(.reduced-motion)`; if `main.js` never runs a CSS failsafe reveals everything after 2.5s; if a module fails to load, `html.motion-failed` shows everything.
- **Placeholders** now carry a small corner label (or none, `"bare": true`, where they sit behind text or inside the ring).
- **No autoplay carousels** in Part A (none is required yet), so no carousel pause control is needed.
- JS modules are not minified: most are 2–6 KB unminified (write-on and pillar-circle are the largest). Minifying can be added to the build in A6 if Lighthouse asks.

### A1: Foundations (2026-11-11)
- **Repo:** local git (`main`), `.gitignore`, `.gitattributes` (LF), `.editorconfig`, `jsconfig.json` (`checkJs`), `package.json` (scripts `build` · `dev` · `check` · `icons`; the only devDependency is `lucide-static@1.58.0`, pinned; no runtime dependencies).
- **Libraries:** `src/lib/html.mjs` (escaping `html` tag, `raw()`, `attrs()`, `cx()`), `url.mjs` (`url()`, `asset()` with a content hash that **throws on a missing asset**, `absoluteUrl()`), `format.mjs` (`isPlaceholder`, `isKnown`, `stripDraft`, Nairobi dates, `slugify`, …), `types.mjs` (JSDoc types for every data file).
- **Build** (`tools/build.mjs`, zero deps): clean → data → copy assets → branded SVG placeholders (generated from the tokens, so they follow the theme of the year) → `theme.css` from `theme.json` + the `site.css` bundle (inlined `@import`s, light minify, `?v=` hashes on font urls) → pages + templates through the layout → `sitemap.xml`, `robots.txt`, `_headers`, `404.html`. `--watch` rebuilds in a fresh process (debounced).
- **Dev server** (`tools/serve.mjs`): `:4000`, Netlify-like (pretty URLs, `/x` → `/x/`, 404 page with status 404, optional `BASE_PATH`), live reload over SSE.
- **Check** (`tools/check.mjs`): lang/title/description/one `h1`, duplicate ids, img alt, `target=_blank` rel, broken links + anchors + sprite symbols, paths outside basePath, assets without `?v=`, images > 300 KB, raw hex outside `tokens.css`/`theme.json`, **14 contrast pairs** with the theme applied, WhatsApp links (HTML + source), third-party iframes/scripts/stylesheets, children's photos without consent, unapproved people's photos, EXIF GPS (JPEG/PNG/WebP), raw `[Draft]` markers. Negative-tested: every rule fires.
- **Deploy:** `netlify.toml` (build → check → publish `dist`, Node 22) + `docs/DEPLOY_NETLIFY.md`.
- **Design foundations:** `tokens.css` (§1–§3), `motion.css` (§5 tokens, view transitions, reduced-motion block), `base.css` (reset, Montserrat body, focus ring, skip link, `.sr-only`, `.eyebrow`, `.script`), `layout.css` (container, section, stack, cluster, split, grid). Layer order `reset, base, layout, components, sections, pages, utilities`.
- **Fonts:** self-hosted Latin WOFF2 + OFL licences: Source Serif 4 roman (variable, covers 600–800), Source Serif 4 italic 500, Montserrat (variable 400–700), Pinyon Script. Preloaded: Source Serif roman + Montserrat.
- **Icons:** 33-symbol sprite (`npm run icons`). Lucide no longer ships brand logos, so Instagram, Facebook and YouTube are simple local SVGs in `src/assets/icons/brand/`.
- **JS:** `boot.js` (tiny, blocking, sets `html.js` before first paint so hidden-until-revealed states never flash) + `main.js` (reduced-motion tracking, loads only the modules in `data-modules`; module registry fills from A2).
- **Data:** all 13 `src/data/*.json` files (unknowns `[CONFIRM]`, draft copy `[Draft]`, sample announcements flagged `"sample": true`).
- **Temporary Home:** wordmark, script tagline, palette swatches (values read from tokens/theme at build time), type samples, branded placeholders, "New website coming soon". Checked at 375 and 1280px, no JS needed.

### Decisions and deviations from the A1 prompt
- **Netlify instead of GitHub Pages** (Dennis, 2026-11-11): `netlify.toml` replaces `.github/workflows/pages.yml`; no `.nojekyll` or `CNAME` (domains are set in the Netlify dashboard); `basePath` is `""`.
- **Draft = noindex:** `site.allowIndexing: false` → `robots.txt` disallows all, `noindex` meta, `X-Robots-Tag` header. Flip it at launch.
- `theme.css` is a separate file (linked after `site.css`) so the Part C CMS can rewrite just the theme.
- Long caching (`immutable`) only for CSS, fonts, images and icons (always referenced with `?v=`); JS revalidates because modules import each other without versions.
- **Deferred to A6:** a Content-Security-Policy header (needs the final embed hosts) and an `og:image` (needs real photos / the official logo).

## Next: ⏸ C1 client walkthrough (`docs/STUDIO_REVIEW.md`), change the screens per round, sign-off → C2

## Earlier "next" (Part B)
Dennis pushes and sends the Netlify link with the client kit. Feedback rounds: `imara-springs-plan/prompts/part-b-client-rounds/` (`feedback-round.md`, and `brand-assets.md` when the logo, photos and documents arrive). Before launch: set `site.allowIndexing: true` (and the domain), add the Content-Security-Policy header, and the official logo (share image + JSON-LD `logo`).

## `[CONFIRM]` register

Everything we need from the church before the site can go live. Nothing here is invented: these are placeholders in `src/data/` until confirmed.

### Church-wide
| # | Item | Where |
|---|---|---|
| 1 | Theme of the year: name (and whether the colours change for 2027) | `theme.json` |
| 2 | ~~Official logo files and exact brand colours~~ Received and applied (round 1). Please ask the designer to confirm the fonts (we identified Montserrat and Covered By Your Grace by eye) | `style/`, `fonts.css` |
| 3 | Domain name | `site.json` |
| 4 | ~~Social media links (church-wide)~~ No church-wide accounts (2026-12-02); see #55 | n/a |
| 5 | Compassion Ministries website link | `locations.json` `family` |
| 6 | One-line descriptions of Kisima Christian School and Compassion Ministries | `locations.json` `family` |

### Each branch (ImaraLIFE · SyokimauLIFE · EmbakasiLIFE · NarokLIFE)
| # | Item | Where |
|---|---|---|
| 7 | ImaraLIFE area / neighbourhood name (and confirm "Syokimau", "Embakasi", "Narok" as the area wording) | `locations.json` |
| 8 | Service times and service names | `locations.json` `services` |
| 9 | Venue name, address, directions link, map location | `locations.json` `venue` |
| 10 | Executive pastors of each branch: names, spouses, a short word, full story, photos, approval (sample cards in place) | `people.json` `executivePastors` |
| 11 | Short welcome from the location pastors | `locations.json` `welcome` |
| 12 | YouTube channel link (one per branch; ImaraLIFE done: @ImaraLIFEchapel) and the latest messages for SyokimauLIFE, EmbakasiLIFE and NarokLIFE | `locations.json` `youtube` |
| 13 | "Give to <branch>" write-up | `locations.json` `give` |
| 14 | Dream Team members (optional: the section hides when empty) | `locations.json` `dreamTeam` |
| 15 | Branch photos | `photos.json` |

### Pillars (Connect · Follow · Belong · Grow)
| # | Item | Where |
|---|---|---|
| 16 | Order of the pillars | `pillars.json` |
| 17 | One-line meaning / tagline of each pillar (drafts in place) | `pillars.json` `tagline`, `summary` |
| 18 | The pastors' write-up for each pillar | `pillars.json` `body` |
| 19 | Scripture for each pillar (reference + translation) | `pillars.json` `scripture` |
| 20 | "Ways to take this step" (3 per pillar: drafts in place) and 4 photos per pillar | `pillars.json` `ways`, `photos` |

### About, people, resources
| # | Item | Where |
|---|---|---|
| 21 | History (timeline) | About page (A5) |
| 22 | Vision & Mission | About page (A5) |
| 23 | Statement of Faith summary | About page (A5), `resources.json` |
| 24 | Lead pastors: spouses' names, a short word each, full stories, photos, approval to publish; and **which branch (if any) each lead pastor also serves at** (Pst Muthengi at ImaraLIFE is an example only) | `people.json` `leadPastors` (`serves`) |
| 25 | ~~The Pastorate~~ Replaced in round 1 by Executive Pastors per branch (#10) | |
| 26 | Elders: names, a short word each, full stories, photos, approval (sample cards in place) | `people.json` `elders` |
| 27 | PDFs: Constitution, Finance Policy, Data Protection Policy, Statement of Faith | `resources.json` |

### Ministries, giving, stories
| # | Item | Where |
|---|---|---|
| 28 | Ministries **per location** (each branch has its own Children, Youth, …, or church-wide) and, per ministry: description, who it's for, when it meets (sample entries in place) | `ministries.json` (`branch`) |
| 29 | "Why we give" write-up | `give.json` |
| 30 | 2 Corinthians 9:7 in the church's preferred translation | `give.json` |
| 31 | "Where your giving goes" text (Branches, Kisima, Compassion, Missions & growth) | `give.json` |
| 32 | Giving FAQ answers (tithe vs offering, giving to a branch/ministry, reporting) | `give.json` |
| 33 | Stories / testimonies (with consent) | `stories.json` |
| 34 | Photos (with consent for any children) | `photos.json` |

### Share image & search
| # | Item | Where |
|---|---|---|
| 35 | ~~Official logo for the share image and Google~~ Done in round 1 | |

### Added in A5
| # | Item | Where |
|---|---|---|
| 36 | Who to contact about personal data (name / email) for the privacy page | `privacy.json` `contact` |
| 37 | History milestones (year + title + a line each) | `about.json` `history.milestones` |
| 38 | Statement of Faith summary points | `about.json` `faith.summary` |
| 39 | Which ministries to feature in the Ministries carousel | `ministries.json` (`featured: true`) |
| 40 | Real events (Part C: from ChurchTrac; until then, replace the samples or keep them labelled) | `events.json` |
| 41 | Photo for the I'm New circle: the church family together on a Sunday | `photos.json` → `imnew.json` `hero.image` |

### Added in round 1
| # | Item | Where |
|---|---|---|
| 42 | Ministry updates: real posts in Part C; until then the two samples (keep or remove) | `posts.json` |
| 43 | A real hero photo (wide, calm at the top: the text now sits low) | `photos.json` → `home.json` / `theme.json` `heroImage` |
| 44 | The designer's confirmation of the logo fonts | `fonts.css` |
| 47 | The ChurchTrac **"I'd like to serve"** link | `site.json` `cta.serve.href` |
| 48 | The **home hero media**: a photo or a YouTube video (the CULTURAL SUNDAY video is a sample) | `home.json` hero `image` |
| 49 | Wording for the metrics statement and line ("Numbers speak"; `[Draft]`) and a photo/video behind it | `home.json` metrics |
| 50 | Real photos for announcements; real articles (the youth update is a sample) | `announcements.json`, `posts.json` |
| 51 | Real sermon resources (the two CULTURAL SUNDAY files are samples) | `locations.json` `youtube.latest[].resources` |
| 52 | **Our history**: the real milestones of Lifespring Chapel and Nairobi Chapel Imara, the merger (year), and since; each with a year, a photo and a few paragraphs | `about.json` `history.milestones` |
| 53 | **Founding pastors** (the bishops and pastors who planted both churches): names, titles, photos, words, bios, approval | `people.json` `foundingPastors` |
| 54 | Each branch's **Advisory** and **Pastorate**: a team photo and the list of names with roles | `locations.json` `teams` |
| 55 | Each location's **social accounts** (YouTube, Instagram, Facebook links) | `locations.json` `social` |
| 56 | Real **stories / testimonies**, each with the person's permission | `stories.json` |
| 57 | **Pillar action links** (ChurchTrac; Recharge = YouVersion plan): every button is blank (no link) until Dennis adds them | `pillars.json` `actions[].href` |
| 58 | **Belong** verse (the document says "Heb 4:24", which doesn't exist) and the text of **Matthew 28:19–20** and **2 Corinthians 8:9** in the church's translation | `pillars.json`, `give.json` |
| 61 | **M-Pesa account wording**: the pamphlet says "Purpose/Tithe/Offering/Support/BYC"; BYC is now the Nehemiah Project | `give.json` |
| 62 | **Service times**: the documents differ (Family service 10am vs Family & Children 9am / Youth 10am) | `locations.json` `services` |
| 63 | **Replace the sample entries** (people, events, announcements, history moments, teams, stories, posts): their labels are off since going live | see `npm run check` |
| 45 | Remove ImaraLIFE's **Sample** live link before launch (set `live.url` to "") | `locations.json` `live` |

### Draft copy awaiting approval
I'm New: the welcome paragraph, the three first-Sunday lines (Arrive, Worship, Kids) and the connect-card / welcome-email intros (`imnew.json`). Give: the hero line. Our People: the hero line. Pillars page: the "ways to take this step" cards and the closing "Ready for your next step?" line. Branch pages: the fallback welcome and "Give to <branch>" lines (used until each branch sends its own). Home: hero headline "Find your place in God's family.", the Sunday, pillars, ministries, locations and stories intros (all marked `[Draft]` in `home.json`); the pillar taglines and summaries; other section intros marked `[Draft]` in `src/data/`.
