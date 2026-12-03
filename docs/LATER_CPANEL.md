# Part C: cPanel + CMS (technical design, for later)

> Don't build any of this in Part A. Part A is shaped for this move: identical URLs, partials that map 1:1 to PHP views, and JSON data that seeds the database.

## Stack
PHP 8.1+ (no framework, no Composer), MySQL via PDO, vanilla-JS Studio, cPanel Cron Jobs, PHPMailer (vendored) for email. The same front-end CSS/JS and our own motion modules. The app lives outside `public_html`. Security baseline: prepared statements, escaping, CSRF, hashed passwords + throttling, an HTML allow-list sanitizer, GD re-encoding of uploads (strips EXIF/GPS), rate limits + honeypots, a CSP, and secrets outside the web root.

## Phases (two prompts, decided 2026-12-03)
- **C1: Studio prototype** (`prompts/part-c-cpanel/C1-studio-prototype.md`): every Studio screen built in plain HTML/CSS/JS inside this project and deployed to **Netlify**. It uses the real data from `src/data/` and saves drafts only in the browser. The client reviews it in rounds until every screen is signed off, and `docs/STUDIO_SPEC.md` (every field of every screen) becomes the spec for C2.
- **C2: PHP + MySQL on cPanel** (`prompts/part-c-cpanel/C2-php-cpanel.md`):
  - **Gate 1:** `docs/DB_SCHEMA.md` (normalised to 3NF, ER diagram, JSON → table mapping), reviewed by Dennis before any migration.
  - **Gate 2:** `docs/AUTH_DESIGN.md` (native PHP sessions + password hashing, roles as data, optional TOTP), reviewed by Dennis.
  - **Then:** the foundation, migrations, the importer, a 1:1 port of the public site (same URLs), auth, the Studio wired to the database, optional ChurchTrac import, and the launch on cPanel (security review, deploy guide, DNS move, backups, handover).

**Out of scope now:**
- payment providers and online payment processing (giving = paybills, bank details and how-to steps, edited in the Studio);
- social media feeds;
- the newsletter, unless the church asks;
- the poster maker, a separate optional project later.
