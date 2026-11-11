# Part C: cPanel + CMS Prompts (use when the client is ready)

> Start only when the ROADMAP sign-off checklist is complete. First update `CLAUDE.md` §2 to "Current part: **Part C**" with the rules from `docs/LATER_CPANEL.md`. Run each phase as its own Claude Code session (paste the block, plan first, commit locally).

---

## C1: PHP migration
Read `CLAUDE.md`, `docs/ROADMAP.md` and `docs/LATER_CPANEL.md`. Move the static site to **PHP 8.1+ + MySQL on cPanel** with identical design and URLs. Set up `app/` (outside the web root: core router, DB/PDO, migrations, views, CSRF, sessions, rate limits) and `public/` (front controller, `.htaccess`, assets, uploads with no script execution). Port every partial/page **1:1** to PHP views. Write `bin/import-part-a.php` (JSON → DB, images re-encoded with GD). Add the installer, a Docker dev env (PHP-Apache + MariaDB + Mailpit), and a zero-dependency test runner. Diff-check every static URL against PHP output. Keep our motion modules unchanged.

## C2: Studio CMS + Theme of the Year editor
Build `/studio` for church staff with plain words, big buttons, autosave, previews, revisions and "Recently removed". Editable: Home sections, pillars, locations (times, venue, pastors, Dream Team, YouTube channel), ministries, events (manual), people (approval flag), resources (PDF upload), stories, photos (consent fields), Give page copy. **Theme of the Year:** colour pickers for accent/deep/sky with a **live preview** of Home, an **automatic contrast check** that blocks unreadable pairs, theme name + hero image + tagline, a scheduled switch date, and an archive of past themes with one-click restore. Roles: admin, editor, **branch editor** (only their branch). Add analytics + a cookie consent banner **only if** the client wants analytics.

## C3: ChurchTrac announcements & events
Using what the client's ChurchTrac account offers (decided in Part B): an iCal/RSS feed imported by cron, a public calendar embed (click-to-load), or the API. Map items to branches and ministries, support "featured", cache results, fall back to manual Studio entries, and show a "last updated" time. Keep the Part A layouts.

## C4: Newsletter
With the chosen tool: embed its signup restyled to match (plus a welcome series for new people via the tool), **or** our own double-opt-in + batched cron sending + one-click unsubscribe. Signup points: Home, I'm New, the footer.

## C5: Giving
With the chosen provider (**PesaPal / Flutterwave / Stripe**). First write `docs/GIVING_DESIGN.md` for approval. Then build: per-branch and per-fund giving (tithe, offering, project), one-off and recurring, the provider's hosted checkout, verified webhooks, idempotent transaction records, email receipts, Studio reports by branch/fund/month, and the branch pages' "Give now" wired to it. Show paybill/till details only if the client asks.

## C6: Poster maker (optional)
A staff-only tool in the Studio for standardised publications: templates (announcement, event, sermon series, verse card) in the current theme-of-year colours and fonts, editable text/photo/date fields, guides that keep the layout on-brand, and export to PNG/JPG (canvas, social sizes: square, story, landscape). Templates are refreshed with the yearly theme.

## C7: Launch on cPanel
A security review (OWASP walk-through, CSRF coverage, no string SQL, upload safety, headers/CSP), a11y + performance re-check, the release package, `docs/DEPLOY_CPANEL.md` (PHP version/extensions, DB, mailbox + Email Deliverability SPF/DKIM/DMARC, config, installer, cron, SSL), the DNS move from GitHub Pages (identical URLs, verify every sitemap URL), backups, a staff handover guide, and a usability session.
