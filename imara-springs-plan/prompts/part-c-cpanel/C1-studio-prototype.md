# C1: The Studio (CMS) as a clickable HTML prototype, on Netlify

> **Where we are:** Part A (the static site) is live on Netlify and Part B (client rounds) is done. Part C turns the site into something the church edits itself. It runs in **two prompts**:
> - **C1 (this one):** the whole Studio built as **static HTML** inside the current project, so it deploys to Netlify like the rest of the site. Dennis reviews it with the client and changes it until every screen is right. Nothing is saved to a server.
> - **C2:** the real thing: PHP + MySQL on cPanel. It starts with Dennis reviewing the database tables and the auth design, then wires the approved Studio to them.
>
> Paste everything below the line into a fresh Claude Code session at the repo root. Use plan mode, wait for OK, build in small steps, **commit locally, never push** (Dennis pushes).

---

Read `CLAUDE.md`, `docs/ROADMAP.md` (especially Part C and every "requests" / "CMS rule" note), `docs/LATER_CPANEL.md`, `docs/PART_C_DECISIONS.md`, `docs/DESIGN_SYSTEM.md`, `docs/CONTENT.md`, `docs/PRIVACY.md` and `docs/PROGRESS.md`. Then read every file in `src/data/` (the Studio edits exactly these fields) and the templates and partials that show them.

**First update `CLAUDE.md` §2** to "Current part: **Part C1, the Studio prototype**" with the rules below, and keep every Part A rule that still applies.

## What we are building
**The Studio** at `/studio/`: the screens church staff will use to edit the website. It is a high-fidelity prototype in plain HTML, CSS and vanilla JS, built by our own `tools/build.mjs` from `src/pages/studio/**` and `src/data/*.json`. It:
- looks and behaves like the finished CMS: real forms filled with the site's current data, real list editing, real previews;
- **saves nothing to a server.** Changes live only in this browser (`localStorage`, key `imara-studio-draft`, versioned), and a **Reset** button clears them. A slim, friendly bar on every Studio page says: "Prototype: your changes stay on this device and don't change the website yet";
- is **not part of the public site**: no links to it from the site, `noindex` on every page, `Disallow: /studio/` in robots.txt, and kept out of the sitemap. `check.mjs` must keep passing; add Studio-specific rules where useful.

**Why a prototype first:** the client reviews every screen and every word on Netlify before we spend time on the database. The approved screens and their fields then become the spec for C2's tables.

## Principles (from the client and the roadmap)
- **Plain words, big buttons.** The people editing are church staff, not developers. "Add a sermon", not "Create entity". One main action per screen.
- **The website grows with its content.** A section shows only when it has content, with no empty sections and no "coming soon" on live pages (ROADMAP "Branch pages grow with their content"). The Studio shows this: each branch screen says which sections are live ("Sermons: showing 1") and which are hidden until something is added.
- **Giving is "how to give", not payments.** There are **no payment providers and no online payment processing.** The Studio edits each location's **M-Pesa paybill**, the **account wording** and the **bank/cheque details**; the site shows them with step-by-step M-Pesa instructions. Only the four branches (ImaraLIFE, SyokimauLIFE, EmbakasiLIFE, NarokLIFE).
- **Privacy rules carry over** (`docs/PRIVACY.md`): photo consent fields, children never named, no WhatsApp links, nothing third-party loading before consent or a click.
- **Every media slot is "Photo or YouTube video"**, and every photo goes through a **crop preview locked to its slot** (desktop + phone preview, focal point).
- **Same look as the site:** our tokens, Montserrat, the blues and greens, the pillar style (blue uppercase words, no colour dots), our own motion modules, no libraries. A separate `assets/css/studio.css` and `assets/js/studio/*.js`, loaded only on Studio pages.
- **Accessible:** WCAG 2.2 AA, keyboard-friendly (lists reorder by keyboard too, not only drag), works at 375px.

## Screens
Each screen edits the real fields from `src/data/`. Lists can be added to, edited, removed and reordered. "Remove" goes to **Recently removed** (restorable). Every screen has **Preview** (opens the real page with the draft applied) and **Save draft**.

1. **Sign in** (a mock: any name, pick a role) and **Dashboard**: what needs attention (unapproved people/photos, events this week, branches with hidden sections, links still missing), recent changes, quick actions.
2. **Locations**, one screen per branch:
   - name, area, welcome text, phone, service times, venue (name, address, map, directions);
   - the **"We're live" link** (Go live / End live, auto-expiry note);
   - the YouTube channel and **sermons** (paste a link: thumbnail, title, date; **resources** per sermon);
   - **teams** (Advisory, Pastorate: wide team photo + names and roles);
   - **socials** (only real links);
   - **giving** (paybill + short write-up);
   - a "what's showing on this page" panel.
3. **Pillars:** for each of the five (Connect, Follow, Belong, Grow, Go): subtitle, commitment line, summary, paragraphs, steps, verse, **action buttons** (label + link + optional note: add, edit, remove, reorder; empty link = blank button) and "ways to take a next step". Order of the pillars around the circle.
4. **Home:** section order and visibility, hero media (photo or YouTube), the metrics ("Numbers speak": add, remove, reorder items), the welcome lines.
5. **Announcements & articles:** one post type: title, summary, media, branch + ministry tags, featured, a **block editor** (paragraph · image with caption · YouTube · pull quote), gallery, publish now or schedule. Each post gets `/news/<slug>/`.
6. **Events:** add and edit by hand, plus **Import from Excel/CSV**:
   - a downloadable template;
   - column mapping;
   - a **review screen** that flags errors and duplicates;
   - edit row by row, post one or all.

   Parse CSV in the browser; for .xlsx, show the flow with a sample file if a no-library parser is too heavy, and say so.
7. **Ministries:** name, location tag (a branch or all), who it's for, summary, image, and **ministry updates** (short posts) with who may post.
8. **People:** lead pastors, founding pastors, elders, executive pastors: title, short word, full story, family, photo (crop preview), **approved** switch, branch. Branch **teams** link here.
9. **Our story (history):** milestones (title, year, which church, photo, story), **drag or keyboard reorder**, a live mini preview of the "Y" timeline.
10. **Stories:** testimonies with the person's **permission** recorded, featured switch, block editor, gallery.
11. **Resources:** documents (upload a PDF: title, category, description).
12. **Giving:** paybill per branch, account wording, the M-Pesa steps text, bank/cheque details, "Why we give". No payment settings.
13. **About:** who we are, rallying call, values, Vision 2030, statement of faith.
14. **Theme of the year:** this one works for real in the browser:
    - colour pickers (accent, deep, sky…) with a **live preview** of Home;
    - an **automatic contrast check** that blocks unreadable pairs (reuse `tools/lib` contrast maths in the browser);
    - theme name, tagline and hero image;
    - a scheduled switch date;
    - past themes to restore.
15. **Media library:** every photo with its consent fields (who, permission given, children present), crop sizes, where it's used.
16. **Users & roles** (mock):
    - admin;
    - editor;
    - **branch editor** (only their branch);
    - **ministry editor** (updates for their ministry at their branch);
    - who approves.

    Shows what each role can see.
17. **Settings:** the serve link, the ChurchTrac connect card link, cookie categories (bumping the version re-asks everyone), sample-label switch.
18. **Recently removed** and **History** (revisions per item, restore).

## How to build it
- Data: at build time, embed the current JSON as the Studio's starting data; the draft in `localStorage` is a diff on top of it. A **Preview** applies the draft to the real templates client-side where practical (or opens the live page beside an "edited fields" list) and is honest about which.
- Reusable pieces: a form-field kit (text, long text, rich-but-safe text, date/time, select, switch, media slot, link with validation, repeatable list with reorder), the crop tool (canvas, locked ratio, focal point, phone/desktop preview), the block editor, the import review table. Keep each small and documented.
- No inline scripts or handlers; `// @ts-check` + JSDoc; modules load only where needed.
- Write **`docs/STUDIO_SPEC.md`** as you go: for every screen, its fields (name, type, required, limits, who may edit, where it shows on the site). **This is the input for C2's database design.**
- Write **`docs/STUDIO_REVIEW.md`**: a walkthrough script for the client session (what to try on each screen, questions to ask), plus a feedback table.

## Review rounds with the client
After the first build, Dennis walks the client through the Studio on Netlify. Each round: record the feedback in `docs/STUDIO_REVIEW.md`, change the screens, update `docs/STUDIO_SPEC.md`, commit. Repeat until Dennis signs off every screen. **Only then move to C2.**

## Definition of done
- Every screen above works on Netlify at 375 / 768 / 1280 / 1600px, keyboard-only, with reduced motion.
- `node tools/build.mjs && node tools/check.mjs` clean; the public site is unchanged and still has no links to `/studio/`.
- `docs/STUDIO_SPEC.md` complete and signed off; `docs/PROGRESS.md` and `docs/CLIENT_NOTES.md` updated.
- Commit locally. Do not push.
