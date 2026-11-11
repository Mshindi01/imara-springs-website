# A3: Home Page

> Prereq: A2 committed. Show me an ASCII wireframe (desktop + mobile) before coding.

---

Read `CLAUDE.md`, `docs/DESIGN_SYSTEM.md` and `docs/CONTENT.md` §3 "Home". Build `src/pages/index.page.mjs` with the 13 sections listed there, each a partial in `src/partials/sections/home-*.mjs`, driven by `src/data/home.json` (order, visibility, copy, image refs) so Part B edits are data edits.

Notes:
- **Hero:** the headline uses `read-out`, the tagline *Fervent · Faithful · Fearless* uses `write-on`, the photo (from `theme.json.heroImage`) gets a slow 1.1 → 1.0 scale settle (1.6s, `--ease-out`), and the 4 **ways-in cards** overlap the hero's bottom edge and reveal with a stagger.
- **Every Get Connected button → `/im-new/`.** The ChurchTrac link must **not** appear on Home.
- **Join us this Sunday:** branch chips switch the times card with a crossfade. Times/venues are `[CONFIRM]` placeholders from `locations.json`. "Directions & details" → that branch page.
- **Pillars section:** the `home` circle + text + **Take your next step** → `/pillars/`.
- **"New here?" band** after the pillars.
- **What's happening:** from `announcements.json` (`sample: true` entries show a small "sample" tag in Part A).
- **Missed Sunday?:** the branch buttons → `/locations/<slug>/#sermons`. **No sermon videos on Home.**
- **Ministries:** our carousel, from `ministries.json`.
- **Locations:** 4 cards + the Kisima (→ https://www.kisimalife.co.ke/, new tab) & Compassion (`[CONFIRM link]`, shows "website coming soon") stand-out cards.
- **Stories:** intro + a 6-tile grid (placeholders).
- **Newsletter:** the styled form. Submit shows an inline "Coming soon: we're setting up our newsletter" message (no network request).
- **Big CTA:** a `read-out` headline + Get Connected.
- Meta, OG image (branded 1200×630), JSON-LD `Church` (name, url, logo, sameAs `[CONFIRM]`).

## Acceptance
It matches the approved sketch's structure with Willow's clarity and our gentle motion. Short sections, no section longer than ~1 viewport. Lighthouse mobile ≥ 90/100. JS off: fully readable. Reduced motion respected. `check` clean.

Commit (local): `feat(home): data-driven home page`.
