# A5: I'm New, Give, About, Our People, Resources, Ministries, Events, Stories, Privacy

> Prereq: A4 committed.

---

Read `CLAUDE.md`, `docs/CONTENT.md` §3 (all remaining pages), `docs/DESIGN_SYSTEM.md` and `docs/PRIVACY.md`. Build the remaining pages. Keep every page **short and broken into sections, tabs or carousels**, never a long scroll.

## 1. `/im-new/`: the destination of every Get Connected button
- **Hero:** "You're welcome here." (`read-out`) + the church-wide welcome (CONTENT §3, kept general), signed *— Your Imara Springs family* in Pinyon Script (`write-on`). A large circle photo labelled **"the church family together on a Sunday"**. Buttons: **Get Connected** (#connect) · Find a location.
- **"Your first Sunday" carousel** (our `carousel.js` in crossfade mode, `--ease-in-out` 700ms, arrows + widening dots + "1 / 4" counter, swipe, keyboard), with 4 slides that each have their own layout:
  1. **Arrive:** a full-width, short (≈380px) photo with a dark gradient and text overlay bottom-left.
  2. **Worship:** text left, photo right.
  3. **Kids:** photo left, text right.
  4. **Get connected:** a deep slide: "Let's stay in touch. Fill in a quick connect card and someone from the Dream Team will reach out to get to know you." + **Fill in the connect card** → the ChurchTrac URL (new tab, `rel="noopener"`, with a visually-hidden "opens in a new tab").
- **#connect:** two cards: the **ChurchTrac connect card** (deep, primary button) and **Get the welcome emails** (the newsletter form, "coming soon" on submit).
- "Find your nearest location" strip.
- **No "New here?" band on this page.**

## 2. `/give/`
Willow-style per CONTENT §3: hero (`read-out`), Why we give (split section), Where your giving goes (4 cards), Finance Policy link, **Ways to give → "Choose your location"** (4 branch buttons → `/locations/<slug>/#give`), FAQ (`<details>`). The "New here?" band. **No providers, paybills or payment forms.**

## 3. About
- `/about/`: tabs or a sub-nav for **History** (a horizontal timeline of milestones `[CONFIRM]`, our carousel on mobile) · **Vision & Mission** (two big cards; the vision statement uses `read-out`) · **Statement of Faith** (a summary + link to the full PDF in Resources).
- `/about/our-people/`: **Lead Pastors** (Pst Aluma & Pst Muthengi with spouses: a large feature with a detailed bio `[CONFIRM]`), **the Pastorate** (a gallery; cards open a `<dialog>` with the detailed bio where one exists, show spouses, and carry an "Executive Pastor" tag where applicable), **Elders** (a simpler grid). Only `approved: true` people render.
- `/about/resources/`: resource cards: Our Constitution · Our Finance Policy · Data Protection Policy · Statement of Faith & Vision (`[CONFIRM files]`; placeholders say "Document coming soon").

## 4. `/ministries/`
A carousel of featured ministries + a grid of all ministries (who it's for, when it meets `[CONFIRM]`) + **Ministry calendar** (the next 8 items from `events.json` where `type: "ministry"`, grouped by month).

## 5. `/events/`
Featured event(s) first, then a month-grouped list with filter chips (All · per branch · Ministries) that work without JS (links to generated filter pages, or every item shown when JS is off). Event detail pages from `templates/event.mjs` (title, date/time, branch, venue, description, "Add to calendar" `.ics` generated at build time). A "sample" tag on sample data.

## 6. `/stories/`: Stories & Socials (Mariners-style)
Featured story + story cards (testimonies, baptisms: `[CONFIRM]`, consented) + a socials section: platform cards (Instagram, Facebook, YouTube `[CONFIRM handles]`) and a click-to-load feed embed placeholder. Story pages from `templates/story.mjs`.

## 7. `/privacy/` + `404`
Privacy per CONTENT §3 and `docs/PRIVACY.md`. 404: "Looks like you've wandered off the path." + links Home · Locations · Get Connected.

Every page except `/im-new/` includes the "New here?" band. Every page has unique meta + OG.

## Acceptance
All pages match the approved sketch's tone. Get Connected always lands on `/im-new/`, and the ChurchTrac link appears **only** there (`check` enforces it). Short pages, nothing scroll-heavy. Lighthouse mobile ≥ 90/100 on each page type. JS off + keyboard + reduced motion verified. `check` clean.

Commit (local): `feat: im-new, give, about, our people, resources, ministries, events, stories, privacy`.
