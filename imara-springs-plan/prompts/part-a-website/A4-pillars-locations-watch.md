# A4: Our Pillars, Locations (+ branch pages) & Watch

> Prereq: A3 committed.

---

Read `CLAUDE.md`, `docs/DESIGN_SYSTEM.md` §3 + §5, `docs/CONTENT.md` §3 (Pillars, Locations, Watch) and `docs/PRIVACY.md`.

## 1. `/pillars/`: the circle is the page's vibe
- The top section: the **page-size pillars circle** (left) + eyebrow "Our Pillars", a `read-out` headline "Four steps. One journey.", an intro, and the line "The circle turns slowly on its own until you choose a pillar." Decorative dashed circles with small coloured dots drift very slowly at the page edges (parallax ≤ 20px, rAF loop, paused off-screen).
- **Detail area** below, swapping on `pillarchange` with a crossfade (`--ease-in-out`, 700ms) and **no layout jump** (reserve the height or animate it smoothly). It contains: the heading "Connect: *Find your people and a place to start.*" (the tagline in Pinyon Script with `write-on`), the write-up, a Scripture line `[CONFIRM]`, 3 "ways to take this step" cards (with dashed-circle bullets in the pillar colour), a **round photo gallery** (4 circles, clicking opens a simple lightbox: our own `<dialog>`), and a **pill-shaped deep CTA band** with Get Connected (→ `/im-new/`).
- Deep links `#connect`, `#follow`, `#belong`, `#grow` select that pillar (and stop auto-advance). The URL hash updates with `history.replaceState` on user selection.
- JS off: all four pillars render as stacked sections with anchors.
- The "New here?" band at the end.

## 2. `/locations/` hub
The hero "One church. Many homes." with a `read-out` headline, 4 branch cards (name, area, the next service time `[CONFIRM]`, "Visit <branch> →"), and the Kisima & Compassion stand-out cards.

## 3. Branch pages: `src/templates/location.mjs` → `/locations/<slug>/` for each branch in `locations.json`
Sections per CONTENT §3, in this order:
1. Hero (deep gradient, branch name, the pastors' short welcome `[CONFIRM]`) + key facts: Sunday services · venue.
2. Buttons: **Get directions** (a Google Maps link, new tab) · **Watch sermons** (#sermons) · **Give to <branch>** (#give).
3. A click-to-load map facade.
4. Your pastors (person cards incl. spouses).
5. **#sermons:** the latest 3 messages from the branch's YouTube channel as click-to-load facades (Part A: placeholders + a "Watch on YouTube ↗" channel link `[CONFIRM]`).
6. **The Dream Team:** a grid of circle photos. **Only rendered when `dreamTeam.length > 0`** (no empty heading, no gap).
7. Happening at <branch> (announcements/events filtered by `branch`).
8. **#give:** "Give to <branch>": a deep gradient card with a write-up, **Give now** (a placeholder: opens a small "Online giving is coming soon. You can give at any Sunday service." dialog) and **Why we give** → `/give/`.
9. The "New here?" band.
- Breadcrumbs, per-page meta, JSON-LD `Church` + `Place` (address `[CONFIRM]`).
- **No WhatsApp links** (`check` enforces it).

## 4. `/watch/`
"Choose your branch to watch the latest message": 4 large branch cards (with a play icon, `read-out` heading) → `/locations/<slug>/#sermons`. A short line: "Each branch shares its own Sunday messages."

## Acceptance
- The pillars page feels like the circle *is* the page: calm 8s rhythm, eased dissolves, write-on taglines, no jumps.
- 4 branch pages generate from data. The Dream Team hides when empty (test with one empty branch). Anchors work.
- Lighthouse mobile ≥ 90/100 on `/pillars/` and a branch page. Keyboard + reduced motion + JS-off verified. `check` clean.

Commit (local): `feat: pillars page, locations hub, generated branch pages, watch chooser`.
