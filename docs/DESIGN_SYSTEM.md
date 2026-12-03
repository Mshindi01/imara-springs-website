# Imara Springs: Design System

> **Feeling:** clear, confident and welcoming, like Willow; warm and local, like Mavuno; with Mariners' pillar circle as the signature. Deep blue, a touch of green, lots of white. Motion is **slow, eased and graceful**: nothing snaps, nothing bounces hard.
> Built with **no animation libraries**: everything in §5 is our own CSS + vanilla JS.

---

## 1. Colour

**Every blue and green is a logo colour** (the official brand kit, `style/ISLC_Brand Kit/`, round 1, 2026-11-23) **or a darker/lighter shade of the same hue** where text contrast needs it. No other blues or greens. The **theme of the year** (`src/data/theme.json`) can override `--accent`, `--deep` and `--sky` each year; the logo itself always keeps its own colours (`--logo-*`).

| Token | Hex | Role |
|---|---|---|
| `--blue` | `#375BA8` | **Logo blue (exact).** Links, secondary buttons, the wordmark (white text 6.5:1) |
| `--sky` | `#25B4E5` | **Logo sky (exact).** Decorative (pillar dot "Belong"), illustrations: not text on white |
| `--accent` | `#9DCB3B` | **Logo green (exact).** **Primary CTA background** with `--deep` text (7.0:1). Highlights, the "Connect" dot |
| `--deep` | `#1C2E55` | Logo-blue hue, darkened: headlines, dark bands, footer, text on accent buttons (white 13.4:1) |
| `--blue-700` | `#2B4783` | Logo-blue hue, mid-dark: gradients, hover on dark (white 9.0:1) |
| `--green-700` | `#56711E` | Logo-green hue, darkened: green as **text** on white (5.6:1): eyebrows |
| `--teal` | `#6F9126` | Logo-green hue, deep: the fourth tone (pillar dot "Grow", tiles). Decorative. (Name kept for compatibility) |
| `--ink` | `#0F1B33` | Body text (17.1:1) |
| `--muted` | `#4E5A74` | Secondary text (6.9:1 on white, 6.3:1 on mist) |
| `--mist` | `#F2F5FA` | Alternate section background |
| `--leaf-50` | `#F1F8E2` | The "New here?" band, the newsletter, sample chips |
| `--line` | `#E0E5F0` | Borders |
| `--on-deep` / `--on-deep-accent` | `#CBD9F6` / `#DBEDB6` | Body / accent text on deep (9.4 / 10.7:1) |
| `--logo-blue` `--logo-sky` `--logo-green` | `#375BA8` `#25B4E5` `#9DCB3B` | The inline logo only; never overridden by the theme |
| `--live` | `#D62828` | The LIVE badge only (white text 5.0:1). The one non-brand colour, by convention |
| `--white` | `#FFFFFF` | Page background |

**Rules:** the CTA is always accent bg + deep text. White text only on `--deep`, `--blue`, `--blue-700`. Decorative colours (`--sky`, `--teal`, logo sky/green) never carry text. `tools/check.mjs` computes contrast for the theme-of-year values and fails the build if any text pair drops below 4.5:1.

**Theme of the year** (`src/data/theme.json`):
```json
{ "year": 2027, "name": "[Theme name]", "accent": "#9DCB3B", "deep": "#1C2E55", "sky": "#25B4E5",
  "heroImage": "images/hero-2027.webp", "tagline": "Fervent · Faithful · Fearless" }
```

### The logo
Source: the designer's brand kit in `style/` (gitignored, ~23 MB). `npm run logos` (`tools/build-logos.mjs`) strips Illustrator's embedded data (365 KB → 6 KB) and writes `src/partials/logo-data.mjs` (inline, CSS-coloured paths) and `src/assets/images/logo/*.svg` (+ `-white` versions).

| Where | Variant |
|---|---|
| Header (white) | **Long, full colour, no tagline** · 44px tall (50px from 1140px). It fits beside "Menu" at 375px |
| Mobile menu, footer (deep) | Long, **mono white** (`logo(name, { mono: true })`); the footer adds the tagline artwork |
| Favicon | The **icon**, full colour |
| Share image (OG) | Stacked, white, + the tagline artwork (`npm run og`) |
| Photo placeholders for leaders | A soft, 16% tint of the icon until a real photo is approved |

Never recolour, stretch, outline or rebuild the logo in type; keep clear space of at least the height of the "I" around it; don't place the full-colour logo on deep backgrounds (use mono white).

---

## 2. Typography

Both typefaces come from the logo.

| Role | Font | Use |
|---|---|---|
| `--font-display` | **Montserrat ExtraBold 800** | Headlines (leading 1.08, tracking −.02em), as "IS" in the logo. Verses and pull quotes in Montserrat 500 (no italics) |
| `--font-sans` | **Montserrat** (300–800, one variable file) | Body, UI, eyebrows and buttons (700, uppercase, tracked). Light 300 echoes "LIFE CHAPEL" |
| `--font-script` | **Covered By Your Grace** (OFL) | The logo's hand lettering. **Accents only**: "— Your Imara Springs family", pillar taglines, small flourishes. Always readable text in the DOM, never under 26px |
| *The tagline* | **The logo artwork itself** | "FERVENT | FAITHFUL | FEARLESS" is never typeset: `partials/tagline.mjs` shows the exact lettering from the logo (an `<img>` with alt text), writing on word by word |

Scale: hero `clamp(2.3rem, 5vw, 4.1rem)` · h2 `clamp(1.8rem, 3.2vw, 2.5rem)` · h3 `1.375rem` · body `1.0625rem/1.7` · eyebrow `.75rem` uppercase `.16em`.

Self-hosted WOFF2 (Latin subset, `tools/subset-fonts.py`) with `font-display: swap`: Montserrat 39 KB (preloaded) + Covered By Your Grace 18 KB. (Before round 1: 192 KB across four files.)

---

## 3. Layout & components

- **Container** 1180px, side padding 32px (20px mobile). Section padding `clamp(64px, 8vw, 96px)`. Short sections: never more than one idea per section.
- **Header:** white, sticky. Logo left; nav: **Locations ▾ · Our Pillars ▾ · Ministries · Watch · Events · About ▾**; right: **Give** (outline pill) + **Get Connected** (accent pill with shadow). Dropdowns are mega-panels: Locations lists the 4 branches + Kisima + Compassion as cards; Our Pillars lists the pillars like the pamphlet (blue uppercase words + subtitles, no dots); About lists History · Vision & Mission · Our People · Resources · Stories. Mobile: a full-screen menu (deep blue) with accordions, and Get Connected pinned at the bottom.
- **Buttons:** `primary` = accent pill, deep text, `0 12px 24px -12px` shadow, min-height 52px. `secondary` = deep pill, white text. `outline` = 2px deep border. `on-dark` variants. Hover: lift 2px + a stronger shadow (`--ease-out`, 250ms). Press: scale .98.
- **Hero (Home):** a deep-blue gradient over the photo, centred eyebrow + headline + script tagline + 2 buttons. The **4 "ways in" cards** overlap the bottom of the hero (Mariners): I'm new · Find a location · Watch a sermon · Give (the Give card is deep).
- **Split section (Willow):** a big serif headline on the left, text + one button on the right.
- **"New here?" band** (on every page except `/im-new/`): `--leaf-50` rounded card, "New here? We'd love to meet you." + "Start here" → `/im-new/`.
- **Cards:** announcement (featured = deep with an accent chip), ministry (image top), location (white, border), **stand-out cards** for Kisima (green gradient) and Compassion (blue gradient) that link out ↗, people (circle photo, name, role, spouse), resource (file type, title, "View PDF").
- **Carousels:** our own (`ui/carousel.js`): scroll-snap track + prev/next + dots + counter, keyboard support, swipe, `aria-roledescription`, no autoplay unless stated.
- **Facades:** YouTube and Google Maps load only on click (no cookies before the click).

### Phase 1 components (2026-12-01)
- **Media slot** (`partials/media.mjs`): a photo key → `img()`; a YouTube link → our thumbnail + a silent, looping background video after consent (`ui/bg-video.js`), with a round glass **Pause/Play** button in the section's bottom corner. Heroes with video get a steadier veil (`.hero:has(.bg-video)`).
- **Cookie prompt** (`partials/consent.mjs`): a white card, bottom left (max 26rem), Accept (primary) · Decline (outline) · "Cookie settings" (text link) → a settings dialog with switches (`.switch`: a real checkbox drawn as track + thumb).
- **Metrics** (`home-metrics.mjs`): full-width media under a deep veil; eyebrow left, statement right (≥ 900px); **glass cards** (7% white, 22% white border, 16px backdrop blur); numbers in Montserrat **300** at 3.75–7rem with a white → `--on-deep-accent` gradient; uppercase tracked label.
- **Article** (`templates/article.mjs`): a 78svh media hero, chips (`.chip--on-dark`), read-out title; a narrow column at 1.125rem/1.8; rounded figures with captions; facade videos; a 4:3 gallery.
- **Announcement card**: media on top (16:9) + a lime play badge for videos; the featured card puts media beside the text only when the card itself is ≥ 620px wide (container query).
- **Calendar reel** (`partials/calendar-reel.mjs`): cards 340px on a scroll-snap line; `--d` (distance from the middle in card widths) → `scale(1 − min(d,2)·0.08)`, `opacity 1 − min(d,2.4)·0.3`, blur beyond 1; a month heading with round arrows; "View full calendar" (outline, small) → a 60rem modal.
- **Sermon resources**: a glass pill "Resources (n)" on the deep band → a modal of `<details>` rows (leaf icon tile, title, type; opens to description + Download).
- **Modals** always use their own colours, even inside dark sections.

### The pillars circle (signature component)
Built from `src/partials/pillar-circle.mjs` + `assets/js/ui/pillar-circle.js` + CSS. Reference: `docs/reference/mariners-pillar-circle.png`.
- An outer **photo ring** (a circle with a crossfading photo per pillar; two stacked layers so photos dissolve rather than cut), a white inner circle, and a **dashed orbit** with **one small blue node per pillar** (five today: Connect, Follow, Belong, Grow, Go), spread evenly (positions computed in `pillar-circle.mjs`), each a real `<button>` with its **uppercase word** label (white pill; the active one blue). The centre shows the active pillar as the **pamphlet wordmark** (big uppercase blue Montserrat ExtraBold) with its grey subtitle. **No per-pillar colours, no icons** (decided 2026-12-02, from the church's pamphlet).
- **The pamphlet list** (`pillarWords()`): each pillar as a strong blue uppercase word with its grey subtitle under it. Used in the nav menu, on Home and as the no-JS list.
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
3. **`write-on.js`:** the handwriting write-on for the hand-lettered accents (`[data-write-on]`, Covered By Your Grace). It renders the phrase as SVG `<text>` and reveals it through an animated **mask**: a thick stroked path that sweeps along the writing direction with a gentle wave (stroke-dashoffset animated with WAAPI, `--ease-in-out`, `--dur-write`). Optional flourish underline: a hand-drawn path that draws after the text (400ms delay). Fallback: a left→right `clip-path` wipe. Used for: the I'm New signature, pillar taglines in the circle, and section flourishes. **The logo tagline artwork** (`[data-write-on-art]`) writes on word by word instead: a left→right clip that rests briefly at each green divider (2.6s, `--ease-in-out` per word).
4. **`crossfade.js`:** a reusable dissolve between two stacked layers (opacity with `--ease-in-out`, `--dur-slow`), used by the pillar ring photos and the carousels.
5. **`pillar-circle.js`:**
   - **Auto-advance every 8 seconds** (`data-interval="8000"`, editable).
   - Each change: the photo ring crossfades (1.2s, ease-in-out); the centre content fades out (300ms) → the new name and tagline fade in, rising 8px and un-blurring (700ms, ease-out); the tagline writes on; the active dot grows (16 → 26px, `--ease-spring`, 500ms) while the old dot shrinks; the dashed orbit keeps a very slow continuous rotation (120s per turn).
   - A thin **progress arc** around the active dot fills over the 8s, so people can see when it will change.
   - **Pauses** on hover, on focus within, when the tab is hidden, and when off-screen. **Stops** after a user picks a pillar. A visible **Pause/Play** button satisfies WCAG 2.2.2.
   - Keyboard: arrow keys move between dots; Enter/Space selects.
6. **`carousel.js`:** slides crossfade or slide with `--ease-in-out` 700ms; the active dot widens (10 → 28px).
7. **`header.js`:** header shadow appears after scroll; mega-menus open with fade + 6px drop (250ms, `--ease-out`) while **the page behind softly blurs** (`.nav-scrim`, `backdrop-filter: blur(6px)` + a light deep tint, 250ms fade; the header and panels stay crisp); the mobile menu slides in (400ms).
8. **`count-up.js`:** odometer numbers: each digit is a 0–9 strip (twice over) that spins and settles (1.5s + 180ms per column, 90ms stagger, `--ease-out`) when half on screen; the real number stays in the DOM.
9. **Tagline write-on** (`write-on.js`, `[data-write-on-art]`): the logo lettering's letters wipe in left to right with a small rise (420ms each, 60ms apart, a breath at each divider); pre-hidden from first paint, so no flash.
10. **`calendar-reel.js`** and **`bg-video.js`**: see "Phase 1 components" above.
11. **Page transitions:** CSS `@view-transition { navigation: auto; }` with a soft 300ms crossfade where supported.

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
