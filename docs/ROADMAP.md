# Imara Springs: Full Roadmap

> **Build Part A now** (a static draft on Netlify for the client to see), **iterate in Part B**, then **move to cPanel in Part C** as the client's wishes grow. Every part leaves a working site.

| Part | Runs on | Delivers | Phases |
|---|---|---|---|
| **A: Website draft** | Netlify | Every page, the pillars circle, our own animations, data-driven content, the theme of the year | A1–A6 |
| **B: Client rounds** | Netlify | Feedback → changes → redeploy, until sign-off | repeatable |
| **C: CMS** | C1 Netlify (HTML prototype) → C2 cPanel (PHP + MySQL) | The Studio CMS (two kinds of user: church editor, branch editor; activity log), giving shown as "how to give" (no payment providers), optional ChurchTrac import | C1, C2 |

```
A1 Foundations ─► A2 Design system & motion ─► A3 Home ─► A4 Pillars, Locations & Watch
   ─► A5 I'm New, Give, About, People, Resources, Ministries, Events, Stories ─► A6 Polish & client kit  ⏸
Part B rounds (repeat) ─► sign-off
C1 Studio prototype in plain HTML on Netlify ─► client review rounds ─► sign-off
C2 PHP + MySQL on cPanel: Gate 1 tables review ─► Gate 2 sign-in review ─► build ─► launch
```

## Part A (now)
- **A1 Foundations:** repo, zero-dep build, `url()`, theme.json → CSS variables, tokens, self-hosted fonts, Lucide sprite, check script, the Netlify config, and a placeholder page live.
- **A2 Design system & motion:** components, our own motion library (easing tokens, reveal, word-by-word "read-out", handwriting write-on, crossfades, carousels), the **pillars circle component**, and `/styleguide/`.
- **A3 Home:** the full home page from the approved sketch.
- **A4 Pillars, Locations & Watch:** `/pillars/` (the circle as the whole page vibe), `/locations/` + 4 generated branch pages (times, map facade, pastors, sermons, Dream Team that hides when empty, Give section, announcements), the Kisima/Compassion cards, and `/watch/` (choose your branch).
- **A5 Everything else:** `/im-new/` (church-wide welcome, the first-Sunday carousel, ChurchTrac card, newsletter form), `/give/`, About (history, vision & mission, statement of faith), Our People (lead pastors, pastorate with spouses, elders), Resources (policies), Ministries (carousel + calendar), Events, Stories & Socials, Privacy, 404.
- **A6 Polish & client kit:** accessibility, performance, SEO, the custom domain option, and CLIENT_NOTES + a feedback template. **⏸ Stop.**
- **Round 1 adjustments (2026-11-23, Dennis):** the official logo and its exact colours and fonts, a calmer hero (ways-in strip off), the blur behind open menus, Our People as Lead Pastors → Elders → Executive Pastors with story modals, executive (and serving lead) pastors on branch pages, ministries tagged by location, and a placeholder for ministry updates.

## Part B (repeat)
`prompts/part-b-client-rounds/feedback-round.md` for each batch of feedback, and `brand-assets.md` when the official logo files, photos and documents arrive.

**Sign-off checklist before Part C:**
- [ ] Page list and copy approved
- [ ] Photos (with consent for any children)
- [ ] Service times, venues, pastors per branch
- [ ] Hosting confirmed (cPanel provider)
- [ ] **Payment provider chosen** (PesaPal / Flutterwave / Stripe)
- [ ] **Newsletter tool chosen**
- [ ] **ChurchTrac access:** what can be pulled (calendar/events/announcements feed, iframe/embed, or API key)
- [ ] Analytics wanted? (if yes → cookie consent in C2)
- [ ] Who edits the site (users and roles)
- [ ] Poster maker wanted? (C6)
- [ ] Domain

## Part C (in progress: C1 first build done 2026-12-03)
Two prompts in `imara-springs-plan/prompts/part-c-cpanel/`: **C1** builds the whole Studio as a clickable HTML prototype on Netlify for client review; **C2** builds it for real in PHP + MySQL on cPanel, after Dennis reviews the database tables and the sign-in design. See `docs/LATER_CPANEL.md`. Same URLs as the static site, so moving from Netlify breaks nothing. `src/data/*.json` seeds the database.

**Ministry updates (a small blog), planned for C2** (requested in round 1; Part A has the layout with sample posts in `src/data/posts.json`):
- A ministry or branch leader writes an **update**: a title, a few words, **one or two photos** (resized and EXIF-stripped on upload) and optional **YouTube links** (shown as click-to-load players).
- Each update is tagged with a **location** (a branch, or "All locations") and a **ministry**, so it appears automatically on `/ministries/` (filterable) and on that branch's page, the same way tagged ministries do.
- Roles: a **ministry/branch editor** can post only for their own branch and ministry; an editor approves before it goes live (optional). Drafts, scheduling, and "Recently removed".
- Data: a `posts` table (id, title, body, date, branch, ministry, status, author) + `post_photos` + `post_videos`; `bin/import-part-a.php` imports `posts.json` (samples are skipped).
- Later, optionally: a page per update (`/ministries/updates/<slug>/`) and an RSS feed.

**Phase 1 requests (2026-12-01), for the CMS:**
- **Every media slot is "Photo or YouTube video".** The editor offers both: upload a photo, or paste a YouTube link (the thumbnail is fetched and stored on our server automatically; the video plays silently in the background after visitor consent).
- **Upload with crop preview, everywhere a photo goes in.** Each slot has a fixed shape (hero 16:9, cards 3:2 / 16:9, leader 5:4, round avatars 1:1, article images free). The cropper is locked to that shape and shows a live preview of the result on desktop and phone, with a focal point for responsive crops; the server makes the srcset sizes in WebP/AVIF and strips EXIF/GPS. The admin sees exactly what goes on the site before saving.
- **Events from Excel:** an **Import** button takes an .xlsx/.csv (a downloadable template: title, date, start, end, branch, ministry, venue, summary, image). It maps the columns, flags errors and duplicates, then opens a **review screen** where each row can be edited one by one, and posted one at a time or all together. The same screen works for ChurchTrac imports.
- **Articles (news):** one post type for announcements and ministry updates: title, summary, media, branch + ministry tags, and a **block editor** (paragraph · image with caption · YouTube), plus an optional gallery; publish now or schedule. Each post gets `/news/<slug>/`.
- **Metrics ("Numbers speak"):** add, remove and reorder items (value, prefix/suffix, label, line of text) and the section media; 1, 2 or 3 items lay themselves out.
- **Sermons:** link (thumbnail fetched), title, date, and **resources** (upload a file or paste a link; title, type, description), shown in the sermon's resources modal.
- **"I'd like to serve" link** (ChurchTrac) in the site settings; per branch later if needed.
- **Cookie settings:** categories editable when analytics or other services are added; bumping the version asks everyone again.

**Phase 2 requests (2026-12-02), for the CMS:**
- **History timeline editor:** add, edit and remove milestones (title, year, which church: Lifespring · Nairobi Chapel Imara · the merger · Imara Springs, a photo, the story) and **drag them into order** anywhere on the timeline; the "Y" redraws itself (lines start at each church's first milestone and join at the merger).
- **People:** lead pastors, founding pastors, elders and executive pastors each with a profile (title, word, bio, family, photo with crop preview, approval).
- **Branch teams:** per branch, Advisory and Pastorate as a team photo (wide crop) plus a list of names and roles; teams can be added or renamed.

**Latest social posts ("feed"): dropped (2026-12-02).** The Meta Graph API work (business accounts, app review, tokens to renew) is too much for what it adds. The site links to each location's accounts instead (Stories & Socials, and "Follow {branch}" on branch pages).

**Pillars (CMS, from the going-live phase):** each pillar's subtitle, commitment, summary, paragraphs, steps, verse, and an **action buttons list** (label + link + optional note; add, remove, edit, reorder). **Contacts & giving:** phone and M-Pesa paybill per location, account wording and bank details, all editable.

**Live services, planned for C2** (requested in round 2; Part A shows the layout with a sample on ImaraLIFE):
- Each branch's Studio page has a **"We're live" field**: paste the YouTube live link, press **Go live**. The title fills in automatically from YouTube (oEmbed, no API key) and can be edited.
- While set: the full-width live player on the branch page, a "Join live" button in its hero, and a "Join us live" card on `/sermons/`. **End live** clears it; it also clears itself after a set time (e.g. 4 hours) so a finished stream never stays up as "live".
- Optional later: after the stream, offer to add it to the branch's latest sermons in one click.
- Sermon links added in the Studio get their thumbnail downloaded and stored on our server automatically (what `npm run thumbs` does in Part A), so pages never load images from YouTube before someone presses play.

### Branch pages grow with their content (CMS rule)
Every section of a branch page (`templates/location.mjs` `branchHas()`) renders **only when it has content**: map (address / map link / directions), pastors (lead pastor here or teams), sermons (at least one message), ministries (any for this branch or all), "Happening at" (announcements), the Dream Team, socials, give (paybill or write-up). Hero facts (service times, venue) and buttons (Watch sermons, Give, Join live) follow the same rule, and links into a section (Home "Missed Sunday?", the Sermons chooser → `#sermons`) only list branches that have it. A new branch starts as a short page and **grows as the admin adds things**. The CMS (Part C) must keep this: no empty sections, no "coming soon" placeholders on live branch pages.

The same rule holds site-wide: on **Home**, "Announcements" renders only when there are announcements (the stories teaser too); on **Stories & Socials**, the stories part disappears when there are no stories yet and the page is just the socials.

### Branch pages as front doors (SEO)
Many people will search for their branch directly ("NarokLIFE", "Imara Springs Syokimau") and land on its page without ever seeing Home, so each branch page must stand on its own:
- In the **sitemap** (done: `/locations/<slug>/` for every branch) and indexable once `site.allowIndexing` is on at launch.
- A unique **title** ("NarokLIFE · Imara Springs Life Chapel") and **meta description** naming the area, service times and venue once known.
- **JSON-LD** `Church` per branch (done: name, url, description, telephone when valid, parentOrganization → the church); add address, geo and opening hours (service times) when confirmed.
- Its own **share image** (Open Graph) once the branch has a photo (today the default image).
- The page explains itself to a first-time visitor: one church with many homes (hero eyebrow + welcome), the strongest CTA "Get Connected", the main nav and breadcrumbs back to Locations and Home.
- Part C / cPanel: friendly redirects for likely typed addresses (e.g. `/narok` → `/locations/narok/`, `site.json` "redirects"), Google Business Profile per branch linking to its page, and the CMS fields above (address, geo, times, photo) feeding the JSON-LD and meta automatically.

## Decisions log
| Date | Decision |
|---|---|
| 2026-11-11 | Inspiration: Willow (strongest), Mariners (pillar circle, ways-in cards), Mavuno |
| 2026-11-11 | Colours: deep blue + touch of green + white (logo), with a yearly theme accent |
| 2026-11-11 | Get Connected → `/im-new/`, which holds the ChurchTrac card. I'm New is not in the nav; a "New here?" band appears on every page |
| 2026-11-11 | Sermons per branch (one YouTube channel each), shown on branch pages. `/watch/` is a branch chooser |
| 2026-11-11 | Giving: a Give page (write-up) + a Give section on every branch page. The provider is decided later |
| 2026-11-11 | No WhatsApp group links (privacy). No poster maker in Part A |
| 2026-11-11 | ERP = ChurchTrac (announcements later, sample data in Part A) |
| 2026-11-11 | No animation libraries: our own motion modules. Pillars circle: slow (8s), eased crossfades, pausable |
| 2026-11-11 | Hosting: ~~GitHub Pages~~ **Netlify** (Git-connected, deploys on push) for Parts A–B → cPanel in Part C. The draft site is `noindex` until launch (`site.allowIndexing`) |
| 2026-11-23 | Official logo applied (long logo in the header, white in the footer and menu, icon as favicon). Blues and greens are the exact logo colours (#375BA8 · #25B4E5 · #9DCB3B) or same-hue shades |
| 2026-11-23 | Fonts from the logo: Montserrat (ExtraBold headlines, replacing Source Serif) and Covered By Your Grace (the hand lettering, replacing Pinyon Script). The tagline uses the logo artwork itself |
| 2026-11-23 | Home: the ways-in strip is off (`home.json` `visible: false`); the hero text sits low so the photo shows. The hero stays a photo (no video for now) |
| 2026-11-23 | People: Lead Pastors → Elders → Executive Pastors. Executive pastors are location pastors and also show on their branch page; a lead pastor who serves at a branch appears there too (that section is hidden otherwise) |
| 2026-11-23 | Ministries are tagged by location: one entry shows on `/ministries/` and on its branch page. Ministry updates (text, photos, YouTube) are a CMS feature for Part C |
| 2026-11-23 | Lead pastors are always listed **Pst Muthengi, then Pst Aluma** |
| 2026-11-23 | "Watch" is now **"Sermons"** (`/sermons/`; `/watch/` redirects) |
| 2026-11-23 | Live services: a per-branch live link shows a full-width live player + a "Join us live" card on Sermons only while set. Always click-to-load: **no autoplay** (decided 2026-11-23) |
| 2026-12-01 | **Cookie prompt + /cookies/** (the client: "let's not curtail ourselves"). Nothing third-party before consent; background YouTube videos only after "Videos & maps"; players and maps stay click-to-load |
| 2026-12-01 | Media slots take a **photo or a YouTube video** (silent background loop after consent, with pause) |
| 2026-12-01 | Home: the stacked logo in the hero (the header logo steps back over it), "Numbers speak" metrics (500+ lives given to Christ), "I'd like to serve" → ChurchTrac. Nav: "Our Locations" |
| 2026-12-01 | Articles at /news/<slug>/ for announcements and ministry updates; the ministry calendar becomes a reel + full-calendar modal; sermons can carry resources |
| 2026-12-02 | Announcements and events open in modals (no event pages); ministry lists are image cards with a side panel |
| 2026-12-02 | History is a horizontal "Y": Lifespring Chapel (older) + Nairobi Chapel Imara merge into Imara Springs Life Chapel |
| 2026-12-02 | Our People: Founding Pastors beside the Lead Pastors; profile modals. Branch level: no individual profiles, just Advisory and Pastorate team photos (lead pastors who serve there stay individual) |
