# Imara Springs Life Chapel: Claude Code Build Pack

> **Hosting change (2026-11-11):** Parts A and B deploy to **Netlify**, not GitHub Pages. Wherever this pack says GitHub Pages / the Pages workflow / Settings → Pages, read it as Netlify. See `docs/DEPLOY_NETLIFY.md` and the project `README.md`.

Static HTML site on **GitHub Pages** first → client rounds → **cPanel + CMS** as the church's needs grow.

```
imara-springs-plan/
├── README.md
├── CLAUDE.md                          ← project memory (repo root)
├── docs/
│   ├── ROADMAP.md                     ← the full plan, sign-off checklist, decisions log
│   ├── DESIGN_SYSTEM.md               ← colours, type, components, the pillars circle, OUR OWN MOTION (§5)
│   ├── CONTENT.md                     ← structure, every page and section, microcopy, [CONFIRM] items
│   ├── PRIVACY.md                     ← no WhatsApp links, click-to-load embeds, consent rules
│   ├── LATER_CPANEL.md                ← Part C design (CMS + theme editor, ChurchTrac, newsletter, giving, posters)
│   └── reference/                     ← logo, Mariners pillar-circle screenshot
└── prompts/
    ├── part-a-website/   A1 foundations · A2 design system & motion · A3 home
    │                     A4 pillars, locations & watch · A5 I'm New, give, about & more · A6 polish ⏸
    ├── part-b-client-rounds/   feedback-round.md · brand-assets.md
    └── part-c-cpanel/          C1-studio-prototype.md (HTML Studio on Netlify) · C2-php-cpanel.md (PHP + MySQL, two review gates)
```

## What's locked in (from the approved sketch)
- **Get Connected** (the strongest button) → the **I'm New** page, which holds the ChurchTrac connect card. I'm New isn't in the menu; a "New here?" band sits on every page.
- **Our Pillars** (Connect · Follow · Belong · Grow): the Mariners-style circle on Home, and the whole vibe of the Pillars page. It turns slowly (8s) with eased dissolves, can be paused, and stops when someone picks.
- **Branch pages** hold the sermons (one YouTube channel each), Give to <branch>, pastors, the Dream Team (hidden when empty) and announcements. `/watch/` is a branch chooser.
- **Motion:** all our own, with no libraries. Handwriting **writes itself on** (the tagline, signatures, pillar taglines), key headlines **read out** word by word, and everything uses gentle ease-in-out curves.
- **Theme of the year:** one `theme.json` now, a CMS screen with live preview + contrast check in Part C.
- **Giving** is "how to give": paybills, bank details and steps. **No payment providers.** **Never:** WhatsApp group links.

## How to run it
1. Create the GitHub repo (public), clone it, and copy in `CLAUDE.md` + `docs/`.
2. Open Claude Code there and paste **A1** (below its `---`), filling in your GitHub username + repo name. Use plan mode, approve, build. It **commits locally only**.
3. Push yourself, then Settings → Pages → Source: **GitHub Actions**.
4. `/clear` → A2 → A3 → A4 → A5 → A6, pushing after each. **Stop after A6** and share the link + `docs/CLIENT_NOTES.md`.
5. Client feedback → `part-b-client-rounds/feedback-round.md` (repeat). Logo files/photos → `brand-assets.md`.
6. When the sign-off checklist in ROADMAP is done → Part C: **C1** (the Studio as an HTML prototype on Netlify, reviewed with the client until signed off), then **C2** (PHP + MySQL on cPanel: Dennis reviews the database tables, then the sign-in design, before anything is built).

**Polish prompt** (after any UI phase):
```
Screenshot this phase's pages at 375, 768, 1280 and 1600px (npx playwright ad hoc, not added to the
project). Compare with willowcreek.org's clarity and DESIGN_SYSTEM.md. List the 10 biggest gaps
(spacing, type, motion easing and timing, CTA strength, mobile), then fix them. Keep motion slow and
eased, keep it dependency-free, and keep accessibility intact. Commit locally.
```
