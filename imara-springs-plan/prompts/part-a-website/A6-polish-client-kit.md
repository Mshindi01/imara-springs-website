# A6: Polish & Client Review Kit (end of Part A)

> Prereq: A5 committed. **After this phase, stop** and send the client the link.

---

Read `CLAUDE.md`, `docs/ROADMAP.md`, `docs/DESIGN_SYSTEM.md` §5 and `docs/PRIVACY.md`.

1. **Motion polish pass:** review every animation against DESIGN_SYSTEM §5 at 1280 and 375px. Easing must feel smooth and unhurried (no linear fades, no abrupt cuts, no layout shifts during transitions). Check the pillars circle's 8s rhythm, the write-on quality (does it look written?) and the read-out pacing (never slower than 1.6s per element). Make sure nothing animates more than once per page view unless the user triggers it. Record the tuned values in DESIGN_SYSTEM §5.
2. **Accessibility:** axe on every page (ad hoc `npx @axe-core/cli`, not added to the project), a manual keyboard + screen-reader pass (header mega-menus, mobile menu, pillars circle, carousels, dialogs, facades, forms), WCAG 2.2.2 (pause for auto-advance), focus order, contrast (incl. theme.json), 200% zoom and 320px reflow, reduced motion and JS off. Write `docs/A11Y_REPORT.md`.
3. **Performance:** WebP/AVIF with `srcset` (add `tools/images.mjs` only if it can call locally installed `cwebp`/`avifenc`; otherwise document a Squoosh workflow), font subsetting + 2 preloads, per-page module loading, no layout shift, all facades. Record a page-weight table (target: < 150 KB JS+CSS+HTML per page, gzipped).
4. **SEO:** unique titles/descriptions, canonical (respects `basePath`/custom domain), OG/Twitter images, JSON-LD (`Church` site-wide, `Place` per branch, `Event` per event, `BreadcrumbList`), sitemap, robots.
5. **Theme of the year demo:** add `docs/THEME_OF_THE_YEAR.md` explaining how to change `theme.json` (and that the CMS will do it in Part C). Prepare 2 alternative example themes in `docs/theme-examples/`, check they pass contrast, and screenshot Home with each for the client.
6. **Client kit:** `docs/CLIENT_NOTES.md` (the preview link, what's done, what's placeholder, how to send feedback) · `docs/FEEDBACK_TEMPLATE.md` (Page · What you see · What you'd like · Priority) · the complete **`[CONFIRM]` question list** in plain language (times, venues, pastors, bios, history, vision/mission, pillar meanings, ministries, documents, socials, the Compassion link, photos with consent) · the **Part C decisions list** (hosting, payment provider, newsletter tool, ChurchTrac access, analytics, editors, poster maker, domain).
7. An optional `site.reviewBanner` ("Draft preview: share your feedback") off by default.

## Acceptance
axe: 0 violations. Lighthouse mobile ≥ 90 performance / 100 accessibility on every page type. `check` clean. The kit is ready to send.

Commit (local): `chore: motion polish, a11y, performance, SEO, theme examples, client kit`.

**⏸ End of Part A.** Dennis pushes, then shares the GitHub Pages link with the client. Next: `prompts/part-b-client-rounds/`.
