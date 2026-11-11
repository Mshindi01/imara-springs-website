# A2: Design System, Our Own Motion Library & the Pillars Circle

> Prereq: A1 committed. Open willowcreek.org and marinerschurch.org in a browser if you can, and look at `docs/reference/`.

---

Read `CLAUDE.md` and `docs/DESIGN_SYSTEM.md` in full (especially §3 "The pillars circle" and §5 "Motion"). If the `frontend-design` skill is available, use it. **No animation or UI libraries: build everything yourself.** Show it all on `/styleguide/` (noindex, excluded from the sitemap).

## 1. Components (partials + CSS + small JS where needed)
Header with mega-menus (Locations · Our Pillars · About) + mobile full-screen menu (focus trap, Esc, body scroll lock), footer, buttons (primary/secondary/outline/on-dark), eyebrow, split section (Willow), the hero with **overlapping "ways in" cards**, the **"New here?" band**, cards (announcement + featured, ministry, location, **Kisima/Compassion stand-out** linking out ↗, person (with spouse + role tag), resource (PDF), story), branch chips (`aria-pressed`), tabs, `<details>` FAQ, form fields + an inline "coming soon" success message, **YouTube facade** and **map facade** (click-to-load, accessible buttons), breadcrumbs.

## 2. Motion modules (`src/assets/js/motion/`), per DESIGN_SYSTEM §5
- `reveal.js` (fade + rise, stagger).
- **`read-out.js`:** the word-by-word "reading out" reveal (fade, 6px rise, a small blur → sharp, ~55ms per word, capped at 1.6s, once). Words stay accessible (`aria-label` on the container, spans `aria-hidden`). Handle punctuation and line wrapping cleanly, and re-split on resize without re-animating.
- **`write-on.js`:** the handwriting write-on for Pinyon Script phrases. SVG `<text>` + a mask whose thick stroke path sweeps along the writing (WAAPI on `stroke-dashoffset`, `--ease-in-out`, 1.8–2.6s scaled to the phrase length), plus an optional flourish underline drawn afterwards. Generate the mask path from the measured text box (a gentle sine-wave sweep across the baseline band), so it works for any phrase. A `clip-path` wipe fallback. **Iterate until it genuinely looks hand-written, not like a plain wipe.**
- `crossfade.js` (two-layer dissolve, `--ease-in-out`, 1.2s).
- `carousel.js` (our own: scroll-snap or crossfade mode, prev/next, dots that widen, counter, keyboard, swipe, `aria-roledescription="carousel"`, no autoplay by default).
- `header.js` (scroll shadow, mega-menu animation, mobile menu).
- View-transition CSS for page navigation.
- All modules: reduced-motion fallbacks, pausing off-screen, < 2 KB each where possible, and no globals.

## 3. The pillars circle (`partials/pillar-circle.mjs` + `ui/pillar-circle.js`)
Exactly per DESIGN_SYSTEM §3 + §5.5:
- The photo ring (two stacked layers, crossfade), white centre, dashed orbit (slow 120s rotation), and 4 dot **buttons** at N/E/S/W in the pillar colours with labels; a centre icon + serif name + a tagline that **writes on**.
- **8-second auto-advance** with a thin progress arc on the active dot; all transitions use **`--ease-in-out`** (an ease-in feel): the photo dissolve 1.2s, the centre content out 300ms → in 700ms (rise + un-blur), the dots resizing with `--ease-spring`.
- Pauses on hover/focus/hidden tab/off-screen, stops after a user picks, a **Pause/Play** button, arrow-key navigation, `aria-live="polite"` announcing the pillar name only on user interaction.
- Two sizes: `home` (≈520px) and `page` (≈600px). The `page` variant emits a `pillarchange` event so `/pillars/` can swap the detail content below.
- No JS: render a static circle showing Connect + a list of the four pillars as links.

## 4. `/styleguide/`
Palette (with contrast numbers, generated from tokens + theme.json) · type (incl. Pinyon Script at real sizes) · buttons · cards · header/menus · the hero + ways-in cards · the "New here?" band · carousels · facades · forms · **the motion lab** (replay buttons for read-out, write-on, reveal, crossfade) · **the pillars circle in both sizes** · a reduced-motion toggle.

## Acceptance
The motion feels **slow, eased and graceful**: nothing snaps. The write-on reads as handwriting. The circle is calm (8s), readable and controllable. All keyboard-accessible. JS off: all content visible. Reduced motion: no auto-advance or animations. `build` + `check` clean. Lighthouse accessibility 100 on `/styleguide/`.

Commit (local): `feat(ui): components, own motion library, read-out & write-on, pillars circle, styleguide`.
