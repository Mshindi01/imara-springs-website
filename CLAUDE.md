# CLAUDE.md — Imara Springs Life Chapel website

> Project memory for Claude Code. Read this file before every task, then:
> - `docs/ROADMAP.md`: the full plan (Part A static site → Part B client rounds → Part C cPanel + CMS). **Know which part you are in.**
> - `docs/DESIGN_SYSTEM.md` before any UI work, and **§5 Motion** before any animation
> - `docs/CONTENT.md` before touching copy, pages or data
> - `docs/PRIVACY.md` before touching photos, people, forms or embeds
>
> **Official brand kit:** `style/ISLC_Brand Kit/` (gitignored; `npm run logos` builds the committed outputs). Blues and greens are the exact logo colours; fonts are Montserrat + Covered By Your Grace (DESIGN_SYSTEM §1–2).
> References in `docs/reference/`: `imara-springs-logo.png` (the early logo reference) and `mariners-pillar-circle.png` (the pillars circle we are reinterpreting). Design inspiration: **willowcreek.org** (strongest), **marinerschurch.org** (the circle, the overlapping "ways in" cards), **mavunochurch.org** (local energy).

## 1. What we are building

The website for **Imara Springs Life Chapel**: **one unified church with multiple branches** (ImaraLIFE, SyokimauLIFE, EmbakasiLIFE, NarokLIFE), plus Kisima Christian School and Compassion Ministries, which have their own websites. Lead pastors: **Pst Muthengi and Pst Aluma** (always in this order). Logo tagline: **Fervent · Faithful · Fearless**.

**The strongest CTA on every page is "Get Connected"**, which goes to the **I'm New page** (`/im-new/`). The ChurchTrac connect card (`https://imarasprings.churchtrac.com/card/45`) lives **inside** that page; the same ChurchTrac link (`site.json` `connectCardUrl`) is used for every other ChurchTrac sign-up too, e.g. "I'd like to serve" (decided 2026-12-03), so ChurchTrac links may appear on any page, but **Get Connected** buttons always go to `/im-new/`. **Give** is the second CTA. Sermons, giving and the Dream Team live **on each branch's page**.

## 2. Current part: **Part C1, the Studio prototype** (on top of the Part A static site)

> **C1 (started 2026-12-03, `imara-springs-plan/prompts/part-c-cpanel/C1-studio-prototype.md`):** the Studio (CMS) is built as a clickable HTML prototype at `/studio/`, inside this project, for client review on Netlify. Rules:
> - **Nothing goes to a server.** Edits live in the browser (`localStorage` `imara-studio-draft`, photos in IndexedDB); **Reset** clears them. The public site is unchanged by the Studio.
> - **Private by address, not by password:** every Studio page is `noindex`, `robots.txt` disallows `/studio/`, it's not in the sitemap, and **no public page links to it except the small footer "Staff" link** (`site.json` `footer.staff`, `rel="nofollow"`, `data-staff-link`; Dennis asked for it 2026-12-03 so the client can get there quickly). `tools/check.mjs` enforces all of this. Its data is the full `src/data` (incl. unapproved bios): Dennis's decision.
> - **One schema** (`src/assets/js/studio/schema.js`) draws every screen and generates `docs/STUDIO_SPEC.md` (`npm run studio:spec`, re-run after every schema change). Pages: `src/templates/studio.mjs`; shell: `src/partials/studio-shell.mjs`; JS: `src/assets/js/studio/`; CSS: `src/assets/css/studio/index.css` → `assets/css/studio.css` (Studio pages only).
> - **Giving is "how to give"** (paybills, bank details, steps); no payment providers, ever, unless Dennis says so. Only the four branches.
> - Review rounds: `docs/STUDIO_REVIEW.md` (walkthrough + feedback + sign-off). C2 (PHP + MySQL on cPanel) starts only after every screen is signed off.
>
> Every Part A rule below still applies to the public site.

### Part A (the static website on Netlify)

> **Hosting decision (2026-11-11):** Parts A and B deploy to **Netlify** (Git-connected), **not GitHub Pages**. The prompt pack in `imara-springs-plan/prompts/` still says GitHub Pages in places: always read that as Netlify (`netlify.toml`, `docs/DEPLOY_NETLIFY.md`, `basePath: ""`).

Hard rules for Part A:
1. **Static only.** Plain HTML, modern CSS and vanilla JS, built by our own **zero-dependency Node build script** (`tools/build.mjs`) from `src/` to `dist/`. Netlify builds on every push to GitHub (`netlify.toml`: build → check → publish `dist/`).
2. **No runtime dependencies. We build our own animations** (CSS + Web Animations API + IntersectionObserver + `requestAnimationFrame`). No GSAP, no animation or carousel libraries, no jQuery, no frameworks. Icons are a local **Lucide** SVG sprite generated at dev time (`lucide-static` is the only devDependency). Fonts are self-hosted.
3. **Git:** commit locally with clear messages, **never push, never create GitHub repos, and never touch GitHub or Netlify settings**. Dennis pushes.
4. **Paths:** every internal link and asset goes through `url()` / `asset()` using `site.basePath` (`""` on Netlify; a sub-path is possible later, e.g. on cPanel). Never hand-write `/assets/...`.
5. **Content lives in data files** (`src/data/*.json`) + small templates. That keeps client edits fast (Part B) and makes the Part C database migration trivial.
6. **Out of scope until Part C:** payment providers and online payment processing (PesaPal/Flutterwave/Stripe), the poster maker, the ChurchTrac announcements feed (Part A uses clearly-labelled sample announcements), and the newsletter backend (Part A has a styled form, not connected). **No WhatsApp group links, ever** (privacy). **M-Pesa paybills and bank/cheque details from the church's pamphlet ARE shown, as text only** (`partials/giving.mjs`, decided 2026-12-02).
7. **Never invent facts:** names, times, venues, history, bios, numbers. Unknowns are `[CONFIRM]` placeholders, listed in `docs/PROGRESS.md`.
8. **Accessibility:** WCAG 2.2 AA. Everything works without JS (motion is enhancement only). Auto-rotating content has a visible pause control.
9. **Privacy:** our own site sets no cookies and has no trackers. **Nothing third-party loads before consent or a click:** a cookie prompt (`partials/consent.mjs`, choice in `localStorage`) gates background videos; sermon players, the live player and maps stay **click-to-load** facades; YouTube thumbnails are our own copies (`npm run thumbs`). `/cookies/` and `/privacy/` describe exactly this. Children only in consented photos, never named.

## 3. Tech (Part A)

| Concern | Choice |
|---|---|
| Source | `src/pages/**/*.page.mjs` (`export const meta`, `export function render(ctx)`), `src/partials/*.mjs`, `src/templates/*.mjs` (generated pages: one per branch, story, event), and `src/data/*.json` |
| Templating | JS template literals with an escaping `html` tag (`src/lib/html.mjs`) + `raw()` for trusted markup |
| Theme | `src/data/theme.json` (**theme of the year**: name, year, colours). The build writes it to `:root` custom properties in `dist/assets/css/theme.css`. Changing the yearly palette = editing one JSON file (and later one CMS screen) |
| CSS | Vanilla: tokens, `@layer`, nesting, `clamp()`, container queries. BEM-ish classes |
| JS | Vanilla ES modules, `// @ts-check` + JSDoc, no inline scripts/handlers. Only the modules a page needs are loaded |
| Motion | Our own small modules in `src/assets/js/motion/` (DESIGN_SYSTEM §5), all honouring `prefers-reduced-motion` |
| Build/dev | `npm run build` (`tools/build.mjs`, `--watch`), `npm run dev` (`tools/serve.mjs --watch`: static server on :4000 + live reload, mimics Netlify incl. pretty URLs, 404 and optional `BASE_PATH`), `npm run check` (`tools/check.mjs`: links, alt text, meta, image weight, raw hex outside tokens, theme contrast, privacy rules), `npm run icons` |
| Deploy | `netlify.toml` (build → check → publish `dist/`); `dist/_headers` (security headers, asset caching, `noindex` while `site.allowIndexing` is false) is generated by the build. See `docs/DEPLOY_NETLIFY.md` |

## 4. Folder structure

```
src/
  pages/      index · im-new · pillars · locations/index · sermons · ministries · events · give · cookies
              about/index · about/our-people · about/resources · stories/index · privacy · 404
  templates/  location.mjs (→ /locations/<slug>/)  story.mjs  event.mjs  article.mjs (→ /news/<slug>/)
  partials/   layout head header footer nav-mega new-here-band cta-band cards pillar-circle carousel
              script-line word-reveal forms figure video-facade map-facade
  data/       site.json theme.json home.json pillars.json locations.json ministries.json events.json
              announcements.json people.json resources.json stories.json give.json photos.json
  assets/     css/ js/ (motion/, ui/) fonts/ icons/ images/ docs/
  lib/        html.mjs url.mjs format.mjs types.mjs (JSDoc types for the data files)
tools/        build.mjs serve.mjs check.mjs build-icons.mjs lib/ (shared.mjs placeholders.mjs)
netlify.toml
docs/
imara-springs-plan/   the prompt pack (A1–A6, Part B, Part C) + its README
```

## 5. Design rules (summary)

- **Willow's clarity:** heavy headlines (Montserrat ExtraBold, as in the logo), short sections (headline on one side, text + **one** strong button on the other), plenty of white, generous buttons with soft shadows.
- **Imara colours:** deep blue, a touch of green, white (from the logo), plus the yearly theme accent.
- **The pillars circle** (Connect · Follow · Belong · Grow · Go, in the pamphlet style: blue uppercase words, no colour dots) is the signature element: on Home, and as the whole vibe of `/pillars/`.
- **Handwriting accents** write themselves on; key headlines and verses "read out" word by word; transitions ease gently and nothing jumps.
- **No long scrolls:** break information into tabs, carousels, cards and separate pages. Navigation does the heavy lifting.

## 6. Workflow for every phase

1. Read this file, the docs the phase names, and `docs/PROGRESS.md`.
2. Plan first. Wait for OK when the phase asks.
3. Build in small steps. `node tools/build.mjs && node tools/check.mjs` must be clean.
4. Check at 375 / 768 / 1280 / 1600px, keyboard-only, with reduced motion, and **with JS disabled**.
5. Lighthouse mobile ≥ 90 performance, 100 accessibility on the pages you touched.
6. Update `docs/PROGRESS.md` (done · next · `[CONFIRM]` register) and `docs/CLIENT_NOTES.md` (plain-language "what's new" for the client).
7. **Commit locally. Do not push.**
