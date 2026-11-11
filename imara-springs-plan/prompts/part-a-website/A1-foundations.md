# A1: Foundations

> Paste everything below the line into Claude Code, from an empty folder containing `CLAUDE.md` and `docs/`. Tell it your **GitHub username and repo name** so it can set `basePath`.

---

Read `CLAUDE.md`, `docs/ROADMAP.md` and `docs/DESIGN_SYSTEM.md` §1–§2. We're in **Part A, phase A1**. Present a short plan, wait for my OK, then build. **Commit locally only. Never push.**

GitHub username: `<YOUR-USERNAME>` · Repo: `<REPO-NAME>`.

## 1. Repo & build
- The structure from CLAUDE.md §4, plus `.gitignore` (`dist/`, `node_modules/`), `.editorconfig`, a `jsconfig.json` (`checkJs`), and a `package.json` with **no runtime dependencies** (devDependency: `lucide-static` only). Scripts: `build`, `dev`, `check`, `icons`.
- `src/lib/html.mjs` (an escaping `html` tag, `raw()`, `attrs()`), `src/lib/url.mjs` (`url()`, `asset()` with a content hash), `src/lib/format.mjs`.
- `tools/build.mjs` (zero deps): clean `dist/` → load `src/data/*.json` → write `theme.css` from `theme.json` (`:root{--accent:…;--deep:…;--sky:…}`) → render `src/pages/**/*.page.mjs` to `dist/<path>/index.html` through the `layout` partial → generate template pages (A4: locations) → copy assets → `sitemap.xml`, `robots.txt`, `404.html`, `.nojekyll`, `CNAME` (if `site.customDomain`). `--watch` uses `fs.watch` with debounce.
- `tools/serve.mjs`: a static server on `:4000` that serves under `basePath`, maps `/x/` → `index.html` and unknown → `404.html` (like GitHub Pages), with live reload via SSE.
- `tools/check.mjs`: broken internal links/anchors, missing alt, missing title/description, duplicate IDs, images > 300 KB, raw hex outside `tokens.css`/`theme.json`, **contrast check of theme.json text pairs** (accent bg + deep text ≥ 4.5, white on deep/blue ≥ 4.5), the privacy rules (`whatsapp.com`/`chat.whatsapp` links forbidden, images of children require `consent: true`, EXIF GPS warning).

## 2. Deploy
- `.github/workflows/pages.yml`: on push to `main` + manual dispatch → Node LTS → build → check → `actions/configure-pages` → `actions/upload-pages-artifact` (`dist`) → `actions/deploy-pages`. Permissions `pages: write`, `id-token: write`. Concurrency `pages`.
- `docs/DEPLOY_GITHUB_PAGES.md`: how Dennis pushes (terminal or GitHub Desktop), Settings → Pages → Source: GitHub Actions, the custom domain later (DNS + Enforce HTTPS + `basePath: ""`).

## 3. Design foundations
- `tokens.css` (DESIGN_SYSTEM §1–§3), `motion.css` (§5 tokens + the reduced-motion block), `base.css` (reset, Montserrat body, focus ring `2px solid var(--blue)` offset 3px, skip link, `.sr-only`), `layout.css`. Layers: `@layer reset, base, layout, components, sections, pages, utilities;`.
- Fonts: self-host **Source Serif 4** (600, 800, 500 italic), **Montserrat** (400–700) and **Pinyon Script** as Latin-subset WOFF2 with OFL licences. `fonts.css` with `font-display: swap`. Preload 2 files.
- The Lucide sprite via `tools/build-icons.mjs` from `src/assets/icons/icons.json` (menu, x, chevron-down, chevron-left, chevron-right, arrow-right, arrow-up-right, map-pin, clock, calendar, play, pause, heart, hand-heart, users, user, church, baby, music, book-open, file-text, download, external-link, mail, phone, sparkles, sun, compass, sprout, link, instagram, facebook, youtube; add simple local brand SVGs if Lucide lacks any).
- `src/assets/js/main.js`: adds `html.js`, detects reduced motion, and dynamic-imports only the modules a page declares (`data-modules="reveal read-out pillar-circle"` on `<body>`).

## 4. Data & placeholder
- `src/data/site.json` (name, tagline, url, basePath, customDomain, connectCardUrl, nav, footer), `theme.json` (DESIGN_SYSTEM §1), `pillars.json` (4 pillars, colours, `[Draft]` taglines/write-ups from CONTENT §3), `locations.json` (4 branches: slug, name, area, `[CONFIRM]` times/venue/pastors/youtube, `dreamTeam: []`, plus `kisima` and `compassion` external entries), and empty-but-typed `ministries.json`, `events.json`, `announcements.json` (sample entries flagged `"sample": true`), `people.json`, `resources.json`, `stories.json`, `give.json`, `photos.json`, `home.json`.
- Branded placeholder images (gradients + labels, SVG). No stock photos.
- A temporary Home: the logo wordmark, the tagline in Pinyon Script, the palette swatches, the type samples and "New website coming soon".
- `docs/PROGRESS.md` (with the full `[CONFIRM]` register) and `docs/CLIENT_NOTES.md`.

## Acceptance
`npm run dev` works at `localhost:4000/<basePath>/`. `build` + `check` are clean. After Dennis pushes and enables Pages, the site works under the sub-path. Zero runtime dependencies.

Commit (local): `chore: foundations — static build, theme of the year, tokens, fonts, icons, pages workflow`.
