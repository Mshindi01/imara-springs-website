# Privacy rules for the website

1. **No WhatsApp group links** anywhere (they expose members' phone numbers).
2. **No cookies or trackers in Part A.** Third-party embeds (YouTube, Google Maps, social feeds) are **click-to-load facades**: nothing loads from those services until the visitor taps. With no analytics, no consent banner is needed. If analytics are added in Part C, add a consent banner then (Kenya Data Protection Act 2019).
3. **Children:** photos of children only from **Imara Springs' consented photo set** (`src/data/photos.json`, `consent: true`). Children are never named. No kids' check-in details beyond general info.
4. **People pages:** pastors, spouses and elders appear only with their approval of the photo and bio (`approved: true` in `people.json`).
5. **Forms in Part A** don't send or store anything (the newsletter form says "coming soon" on submit). The ChurchTrac connect card is ChurchTrac's own form, opened in a new tab.
6. **Images:** export without EXIF/GPS. `tools/check.mjs` warns on GPS data in JPEGs.
7. **Data Protection Policy:** linked in the footer and on `/privacy/`.
