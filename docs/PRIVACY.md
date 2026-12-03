# Privacy rules for the website

1. **No WhatsApp group links** anywhere (they expose members' phone numbers).
2. **Consent before anything third-party** (since 2026-12-01). Our own website sets no cookies and has no trackers. A small **cookie prompt** (`partials/consent.mjs`, `ui/consent.js`) asks once: *Essential* (always on: only remembers the choice, in `localStorage`), *Videos & maps*, *Statistics* (not used; off). The choice is versioned (`ui/consent-state.js` `VERSION`): bump it when categories change.
   - **Background videos** (`partials/media.mjs`) load from YouTube only after *Videos & maps* is allowed; before that, and on decline, our own thumbnail shows.
   - **Sermon players, the live player and maps** stay **click-to-load facades** whatever the choice.
   - **Thumbnails** are our own copies (`npm run thumbs` → `images/video/<id>.jpg`); pages never load `ytimg.com`.
   - `tools/check.mjs` fails the build if any built page has a YouTube/Google iframe or a YouTube-hosted image.
   - `/cookies/` lists who may set cookies and when; `/privacy/` explains it in plain words. Keep both in step with what the site loads. When analytics are added (Part C), switch the *Statistics* category on, behind the same prompt.
3. **Children:** photos of children only from **Imara Springs' consented photo set** (`src/data/photos.json`, `consent: true`). Children are never named. No kids' check-in details beyond general info.
4. **People pages:** pastors, spouses and elders appear only with their approval of the photo and bio (`approved: true` in `people.json`). Clearly-labelled **Sample** cards may preview the layout, but never with a real photo (`check.mjs` enforces it).
5. **Forms in Part A** don't send or store anything (the newsletter form says "coming soon" on submit). The ChurchTrac connect card is ChurchTrac's own form, opened in a new tab.
6. **Images:** export without EXIF/GPS. `tools/check.mjs` warns on GPS data in JPEGs.
7. **Data Protection Policy:** linked in the footer and on `/privacy/`.
8. **The Studio prototype (C1, `/studio/`)** is private by its address only: noindex, `Disallow: /studio/`, not in the sitemap, and linked only from a small "Staff" link in the footer (`rel="nofollow"`, Dennis's request 2026-12-03; remove `site.json` `footer.staff` to hide it). `check.mjs` enforces all of this. Its starting data (`/studio/seed.json`) is the whole of `src/data`, **including unapproved bios** (Dennis's decision, 2026-12-03: the same data is in the repository). Nothing typed in the Studio leaves the browser. Photos added there are compressed and stripped of camera data/GPS before being stored, on that device only. The Studio records photo consent (who, permission, children) and story permission; C2 makes these real, behind sign-in.
