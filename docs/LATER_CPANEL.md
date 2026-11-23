# Part C: cPanel + CMS (technical design, for later)

> Don't build any of this in Part A. Part A is shaped for this move: identical URLs, partials that map 1:1 to PHP views, and JSON data that seeds the database.

## Stack
PHP 8.1+ (no framework, no Composer), MySQL via PDO, vanilla-JS Studio, cPanel Cron Jobs, PHPMailer (vendored) for email. The same front-end CSS/JS and our own motion modules. The app lives outside `public_html`. Security baseline: prepared statements, escaping, CSRF, hashed passwords + throttling, an HTML allow-list sanitizer, GD re-encoding of uploads (strips EXIF/GPS), rate limits + honeypots, a CSP, and secrets outside the web root.

## Phases
- **C1: PHP migration:** a front controller, migrations, the installer, the 1:1 template port, and `bin/import-part-a.php` (JSON → DB). A visual diff check against the static build.
- **C2: Studio CMS:** plain-language, big-button editing for Home sections, pages, pillars, locations (times, pastors, Dream Team, sermons channel), ministries (each tagged with its location), people (lead pastors, elders, executive pastors per branch: title, short word, full story, photo approval), **ministry updates** (text, one or two photos, YouTube links, tagged by location and ministry; see ROADMAP "Ministry updates"), resources (PDF uploads), stories, and photos (with consent fields). Autosave, previews, revisions, "Recently removed". **Theme of the year editor:** pick accent/deep/sky colours with **live preview** and an **automatic contrast check** (blocks unreadable combinations), set the theme name, hero image and tagline, schedule the switch date, and keep previous years' themes to restore. Roles: admin, editor, branch editor (only their branch), ministry editor (updates for their ministry at their branch). **Cookie consent** only if analytics are added.
- **C3: ChurchTrac & events:** pull announcements/events from ChurchTrac (decide by what their account offers: iCal/RSS feed → cron import, public calendar embed (click-to-load), or API). Featured flags, per-branch filtering, fallback to manual entries in the Studio.
- **C4: Newsletter:** use the chosen tool's embed restyled to match, *or* our own double-opt-in + batched cron sending (as in our other cPanel builds). A welcome series for new people.
- **C5: Giving:** with the chosen provider (**PesaPal**, **Flutterwave** or **Stripe**): per-branch giving (fund + branch), one-off and recurring, webhooks verified + idempotent, receipts, and Studio reporting by branch/fund. Paybill/Till details per branch only if the client wants them shown.
- **C6: Poster maker (optional):** a staff-only tool for standardised publications: templates (announcement, event, sermon series) in the theme-of-year colours, edit text/photo, export PNG/JPG via canvas. A template library is editable yearly.
- **C7: Launch:** a security review, the cPanel deploy guide, the DNS move from Netlify, backups, a staff handover, and a usability session.
