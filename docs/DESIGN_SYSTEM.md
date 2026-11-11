# Imara Springs: Design System

> **Feeling:** clear, confident and welcoming, like Willow; warm and local, like Mavuno; with Mariners' pillar circle as the signature. Deep blue, a touch of green, lots of white. Motion is **slow, eased and graceful**: nothing snaps, nothing bounces hard.
> Built with **no animation libraries**: everything in §5 is our own CSS + vanilla JS.

---

## 1. Colour

Base palette (from the logo: **verify exact values against the official logo file in Part B**). The **theme of the year** (`src/data/theme.json`) can override `--accent`, `--deep` and `--sky` each year. Everything else derives from them.

| Token | Hex | Role |
|---|---|---|
| `--deep` | `#0E2A4F` | Headlines, dark bands, footer base, primary text on accent buttons |
| `--blue` | `#1F5FA8` | Brand blue (logo), links, secondary buttons (white text 6.4:1) |
| `--blue-700` | `#163E73` | Gradients, hover on dark |
| `--sky` | `#4FB3E8` | Decorative (pillar dot "Belong"), illustrations: not text on white |
| `--accent` | `#7AC943` | **Primary CTA background** (logo green) with `--deep` text (7.0:1). Highlights, the "Connect" dot |
| `--green-700` | `#2E7D32` | Green as **text** on white (5.1:1): eyebrows |
| `--teal` | `#2BA59A` | Decorative (pillar dot "Grow") |
| `--ink` | `#10233F` | Body text (15.7:1) |
| `--muted` | `#4A5B73` | Secondary text (6.9:1 on white, 6.4:1 on mist) |
| `--mist` | `#F2F6FB` | Alternate section background |
| `--leaf-50` | `#EAF6E0` | The "New here?" band and the newsletter background |
| `--line` | `#E3E9F2` | Borders |
| `--on-deep` | `#CFE3F7` / `#D7F0C4` | Body / accent text on deep (10.9 / 11.7:1) |
| `--white` | `#FFFFFF` | Page background |

**Rules:** the CTA is always accent bg + deep text. White text only on `--deep`, `--blue`, `--blue-700`. Decorative colours (`--sky`, `--teal`) never carry text. `tools/check.mjs` computes contrast for the theme-of-year values and fails the build if any text pair drops below 4.5:1.

**Theme of the year** (`src/data/theme.json`):
```json
{ "year": 2027, "name": "[Theme name]", "accent": "#7AC943", "deep": "#0E2A4F", "sky": "#4FB3E8",
  "heroImage": "images/hero-2027.webp", "tagline": "Fervent · Faithful · Fearless" }
```

---

## 2. Typography

| Role | Font | Use |
|---|---|---|
| `--font-display` | **Source Serif 4** (600, 800, 500 italic) | Headlines (800, tight leading 1.04), pull quotes and verses (500 italic): Willow's confident serif |
| `--font-sans` | **Montserrat** (400, 500, 600, 700) | Body, UI, small-caps eyebrows and buttons (700, uppercase, tracking .08–.1em). Echoes the logo wordmark |
| `--font-script` | **Pinyon Script** (OFL) | **Accents only**, echoing the logo's calligraphic tagline: "Fervent · Faithful · Fearless", "— Your Imara Springs family", small flourishes on section intros ("welcome home"), pillar taglines. Always paired with readable text or an `aria-label`, and never under 26px |

Scale: hero `clamp(2.6rem, 5.5vw, 4.6rem)` · h2 `clamp(2rem, 3.6vw, 2.75rem)` · h3 `1.5rem` · body `1.0625rem/1.7` · eyebrow `.75rem` uppercase `.16em`.

All fonts are self-hosted WOFF2 (Latin subset) with `font-display: swap`. Preload Source Serif 800 + Montserrat 400 only.

---

## 3. Layout & components

- **Container** 1180px, side padding 32px (20px mobile). Section padding `clamp(64px, 8vw, 96px)`. Short sections: never more than one idea per section.
- **Header:** white, sticky. Logo left; nav: **Locations ▾ · Our Pillars ▾ · Ministries · Watch · Events · About ▾**; right: **Give** (outline pill) + **Get Connected** (accent pill with shadow). Dropdowns are mega-panels: Locations lists the 4 branches + Kisima + Compassion as cards; Our Pillars shows the 4 pillars with their dot colours; About lists History · Vision & Mission · Our People · Resources · Stories. Mobile: a full-screen menu (deep blue) with accordions, and Get Connected pinned at the bottom.
- **Buttons:** `primary` = accent pill, deep text, `0 12px 24px -12px` shadow, min-height 52px. `secondary` = deep pill, white text. `outline` = 2px deep border. `on-dark` variants. Hover: lift 2px + a stronger shadow (`--ease-out`, 250ms). Press: scale .98.
- **Hero (Home):** a deep-blue gradient over the photo, centred eyebrow + headline + script tagline + 2 buttons. The **4 "ways in" cards** overlap the bottom of the hero (Mariners): I'm new · Find a location · Watch a sermon · Give (the Give card is deep).
- **Split section (Willow):** a big serif headline on the left, text + one button on the right.
- **"New here?" band** (on every page except `/im-new/`): `--leaf-50` rounded card, "New here? We'd love to meet you." + "Start here" → `/im-new/`.
- **Cards:** announcement (featured = deep with an accent chip), ministry (image top), location (white, border), **stand-out cards** for Kisima (green gradient) and Compassion (blue gradient) that link out ↗, people (circle photo, name, role, spouse), resource (file type, title, "View PDF").
- **Carousels:** our own (`ui/carousel.js`): scroll-snap track + prev/next + dots + counter, keyboard support, swipe, `aria-roledescription`, no autoplay unless stated.
- **Facades:** YouTube and Google Maps load only on click (no cookies before the click).

### The pillars circle (signature component)
Built from `src/partials/pillar-circle.mjs` + `assets/js/ui/pillar-circle.js` + CSS. Reference: `docs/reference/mariners-pillar-circle.png`.
- An outer **photo ring** (a circle with a crossfading photo per pillar; two stacked layers so photos dissolve rather than cut), a white inner circle, and a **dashed orbit** with **4 dots at N/E/S/W** that are real `<button>`s labelled Connect (accent), Follow (blue), Belong (sky), Grow (teal). The centre shows an icon, the pillar name (serif) and a one-line tagline.
- A faint decorative dashed circle partly off-canvas behind the section (as in the Mariners reference), with two small coloured dots on it.
- Pillar data comes from `src/data/pillars.json`.

---

## 4. Imagery
Real Imara Springs photos: worship, welcome teams, baptisms, small groups, kids church (consent), outreach. Warm and natural. Until photos arrive: branded placeholders (gradient + label), never stock photos of other churches.

---

## 5. Motion: our own, gentle, beautiful

### Tokens (`assets/css/motion.css`)
| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | Entrances, reveals (quick start, long soft landing) |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | **Crossfades and the pillar transitions**: the "ease in" feel, slow start, slow finish |
| `--ease-soft` | `cubic-bezier(.4, 0, .2, 1)` | Hovers, small UI |
| `--ease-spring` | `cubic-bezier(.34, 1.4, .64, 1)` | Only the active pillar dot growing (a tiny overshoot) |
| `--dur-fast` | 200ms | hovers |
| `--dur-base` | 600ms | reveals |
| `--dur-slow` | 1200ms | pillar crossfades, photo dissolves |
| `--dur-write` | 1800–2600ms | handwriting write-on |

### Modules (`assets/js/motion/`, each < 2 KB, no dependencies)
1. **`reveal.js`:** IntersectionObserver adds `.is-in` to `[data-reveal]` (fade + 16px rise, `--ease-out`, 600ms). `[data-reveal-stagger]` children get `--i` for 70ms steps. Content is visible without JS (hidden states only under `html.js`).
2. **`read-out.js`:** the "reading out" effect for key headlines, verses and short statements (`[data-read-out]`). It splits text into words (the original text stays once in a `.sr-only` copy; the word spans are `aria-hidden`), then reveals word by word: each word fades from 0 → 1, rises 6px and un-blurs (`filter: blur(4px)` → 0) with `--ease-out` over 600ms, ~55ms apart. The stagger is capped at 1.0s (long headlines tighten the step), so **every element is fully read out within 1.6s**. It runs once, when 35% visible. Variant `data-read-out="line"` reveals line by line for longer text.
3. **`write-on.js`:** the handwriting write-on for Pinyon Script accents (`[data-write-on]`). It renders the phrase as SVG `<text>` and reveals it through an animated **mask**: a thick stroked path that sweeps along the writing direction with a gentle wave (stroke-dashoffset animated with WAAPI, `--ease-in-out`, `--dur-write`). Optional flourish underline: a hand-drawn path that draws after the text (400ms delay). Fallback: a left→right `clip-path` wipe. Used for: the hero tagline, the I'm New signature, pillar taglines in the circle, and section flourishes.
4. **`crossfade.js`:** a reusable dissolve between two stacked layers (opacity with `--ease-in-out`, `--dur-slow`), used by the pillar ring photos and the carousels.
5. **`pillar-circle.js`:**
   - **Auto-advance every 8 seconds** (`data-interval="8000"`, editable).
   - Each change: the photo ring crossfades (1.2s, ease-in-out); the centre content fades out (300ms) → the new name and tagline fade in, rising 8px and un-blurring (700ms, ease-out); the tagline writes on; the active dot grows (16 → 26px, `--ease-spring`, 500ms) while the old dot shrinks; the dashed orbit keeps a very slow continuous rotation (120s per turn).
   - A thin **progress arc** around the active dot fills over the 8s, so people can see when it will change.
   - **Pauses** on hover, on focus within, when the tab is hidden, and when off-screen. **Stops** after a user picks a pillar. A visible **Pause/Play** button satisfies WCAG 2.2.2.
   - Keyboard: arrow keys move between dots; Enter/Space selects.
6. **`carousel.js`:** slides crossfade or slide with `--ease-in-out` 700ms; the active dot widens (10 → 28px).
7. **`header.js`:** header shadow appears after scroll; mega-menus open with fade + 6px drop (250ms, `--ease-out`); the mobile menu slides in (400ms).
8. **Page transitions:** CSS `@view-transition { navigation: auto; }` with a soft 300ms crossfade where supported.

**Reduced motion:** every module checks `matchMedia('(prefers-reduced-motion: reduce)')`. There's no auto-advance, no write-on (text shows immediately), no read-out (text shows immediately), crossfades become instant, and orbit rotation stops. **No JS:** all content is visible; the pillars render as four stacked sections.

### Tuned values (A6 motion pass, checked at 1280 and 375px)
| Motion | Value | Notes |
|---|---|---|
| Reveal (fade + 16px rise) | 600ms `--ease-out`, 70ms stagger | Once, at 12% visible |
| Read-out | 600ms per word, 55ms step, stagger ≤ 1.0s | Element done ≤ 1.6s; once at 35% visible |
| Write-on | 1.8–2.6s by phrase length (1500ms + 30ms/char), `--ease-in-out`; pen stroke ≈ 0.78em slanted 22°, soft fill trailing 15% | Flourish 800ms after a 400ms pause; once at 50% visible |
| Pillars circle | 8000ms per pillar; ring dissolve 1200ms; centre out 300ms → in 700ms (`--ease-in-out`, 8px rise + un-blur); dot 500ms `--ease-spring`; orbit 120s per turn | The progress arc *is* the timer (linear on purpose: it shows time passing) |
| `/pillars/` detail swap | 700ms `--ease-in-out` crossfade + 8px rise, tagline writes on 350ms later | All four details share one cell: no layout jump |
| Edge circles (`drift.js`) | 26s / 21s sine wander ±10px + scroll parallax clamped ±20px | One rAF loop, stops off-screen and with reduced motion |
| Inner-page hero orbit | one turn per 180s | Decorative, linear rotation |
| Carousels | 700ms `--ease-in-out` (slide: eased rAF scroll; fade: crossfade) | User-triggered only |
| Chips swap (Home Sunday) | in 600ms / out 400ms `--ease-in-out` | User-triggered |
| Dialogs / lightbox | 350ms `--ease-out` (fade + 12px rise / scale .97 → 1) | |
| Hero photo settle | 1.1 → 1.0 over 1600ms `--ease-out` | Once |
| Page transitions | 300ms view-transition crossfade | Where supported |

**Once per page view:** reveals, read-outs, write-ons and the hero settle run once (observers disconnect); everything else runs only when the visitor acts, except the pillars circle's 8s rhythm (pausable) and the slow decorative orbits/drift. **No layout shift during transitions:** Lighthouse CLS ≤ 0.017 on every page type (crossfades share a grid cell; fonts have metric-matched fallbacks).

Animate only `opacity`, `transform`, `filter` (small blur), `clip-path` and `stroke-dashoffset`. Use one shared `requestAnimationFrame` loop where continuous motion is needed. Pause everything off-screen.
