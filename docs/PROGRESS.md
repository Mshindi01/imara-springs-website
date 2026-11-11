# Progress

> Updated at the end of every phase. **Current: Part A · A2 done → next A3 (Home).**

## Done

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

## Next: A3 (Home)
The full home page from the approved sketch (CONTENT §3), built from the A2 partials. Replace the coming-soon Home and delete `css/pages/coming-soon.css` (and its `@import`). Links from Home to pages built in A4/A5 are reported by `check` as planned, not as errors.

## `[CONFIRM]` register

Everything we need from the church before the site can go live. Nothing here is invented: these are placeholders in `src/data/` until confirmed.

### Church-wide
| # | Item | Where |
|---|---|---|
| 1 | Theme of the year: name (and whether the colours change for 2027) | `theme.json` |
| 2 | Official logo files (SVG/PNG) and exact brand colours (verify against the logo) | `tokens.css`, favicon |
| 3 | Domain name | `site.json` |
| 4 | Social media links: Instagram, Facebook, church-wide YouTube (if any) | `site.json` `social` |
| 5 | Compassion Ministries website link | `locations.json` `family` |
| 6 | One-line descriptions of Kisima Christian School and Compassion Ministries | `locations.json` `family` |

### Each branch (ImaraLIFE · SyokimauLIFE · EmbakasiLIFE · NarokLIFE)
| # | Item | Where |
|---|---|---|
| 7 | ImaraLIFE area / neighbourhood name (and confirm "Syokimau", "Embakasi", "Narok" as the area wording) | `locations.json` |
| 8 | Service times and service names | `locations.json` `services` |
| 9 | Venue name, address, directions link, map location | `locations.json` `venue` |
| 10 | Location pastors (names, spouses, photos, approval) | `locations.json` `pastors` |
| 11 | Short welcome from the location pastors | `locations.json` `welcome` |
| 12 | YouTube channel link (one per branch) | `locations.json` `youtube` |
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
| 20 | "Ways to take this step" (3 per pillar) and photos | `pillars.json` `ways`, `photos` |

### About, people, resources
| # | Item | Where |
|---|---|---|
| 21 | History (timeline) | About page (A5) |
| 22 | Vision & Mission | About page (A5) |
| 23 | Statement of Faith summary | About page (A5), `resources.json` |
| 24 | Lead pastors: spouses' names, detailed bios, photos, and approval to publish | `people.json` |
| 25 | The Pastorate: names, roles (incl. Executive Pastor), spouses, bios, photos, approval | `people.json` `pastorate` |
| 26 | Elders: names, photos, approval | `people.json` `elders` |
| 27 | PDFs: Constitution, Finance Policy, Data Protection Policy, Statement of Faith | `resources.json` |

### Ministries, giving, stories
| # | Item | Where |
|---|---|---|
| 28 | Ministry list (suggested: Children, Youth, Women, Men, Worship, Couples & Family) and, per ministry: description, who it's for, when it meets | `ministries.json` |
| 29 | "Why we give" write-up | `give.json` |
| 30 | 2 Corinthians 9:7 in the church's preferred translation | `give.json` |
| 31 | "Where your giving goes" text (Branches, Kisima, Compassion, Missions & growth) | `give.json` |
| 32 | Giving FAQ answers (tithe vs offering, giving to a branch/ministry, reporting) | `give.json` |
| 33 | Stories / testimonies (with consent) | `stories.json` |
| 34 | Photos (with consent for any children) | `photos.json` |

### Draft copy awaiting approval
Hero headline "Find your place in God's family.", the coming-soon line, the pillar taglines and summaries, and the section intros marked `[Draft]` in `src/data/`.
