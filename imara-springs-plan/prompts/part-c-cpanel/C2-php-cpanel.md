# C2: The real CMS: PHP + MySQL on cPanel

> **Start only when C1 is signed off:** every Studio screen approved by the client and `docs/STUDIO_SPEC.md` final. This prompt has **two review gates**. Claude stops at each and waits for Dennis: first the **database tables**, then the **sign-in (auth) design**. Nothing is built past a gate without his OK.
>
> Paste everything below the line into a fresh Claude Code session at the repo root. Use plan mode, wait for OK, build in small steps, **commit locally, never push**.

---

Read `CLAUDE.md`, `docs/ROADMAP.md`, `docs/LATER_CPANEL.md`, `docs/PART_C_DECISIONS.md`, `docs/STUDIO_SPEC.md`, `docs/STUDIO_REVIEW.md`, `docs/PRIVACY.md`, `docs/PROGRESS.md`, every file in `src/data/`, and the Studio prototype in `src/pages/studio/`. Update `CLAUDE.md` §2 to "Current part: **Part C2, PHP + MySQL on cPanel**".

## Where we are going
The public site keeps **identical URLs, design and behaviour** (moving off Netlify breaks no link), and the approved Studio becomes real:
- **PHP 8.1+** (no framework). **MySQL/MariaDB via PDO.**
- Runs on a normal **cPanel** account: the app outside `public_html`, cron jobs for scheduled work, PHPMailer (vendored) for email.
- Our own CSS, JS and motion modules are reused unchanged.
- `src/data/*.json` seeds the database once (`bin/import-part-a.php`).

**Decided and not built:**
- **No payment providers and no online payment processing.** Giving stays "how to give": each location's M-Pesa paybill, the account wording, bank/cheque details and the steps, all edited in the Studio.
- No social media feeds: links only.
- No newsletter, unless the church asks later.
- The poster maker is a separate, optional project later.
- Only the four branches (ImaraLIFE, SyokimauLIFE, EmbakasiLIFE, NarokLIFE) unless the church adds more through the Studio.

## Gate 1: the database tables (stop for review)
Before any migration or PHP code, write **`docs/DB_SCHEMA.md`**:
- **Every table** with its columns, types, NULL/NOT NULL, defaults, primary key, foreign keys (with ON DELETE behaviour), unique constraints and indexes. Use `utf8mb4` and InnoDB.
- **Normalised to 3NF.** No repeated groups or comma lists:
  - a branch's service times, teams, team members, socials, sermons and sermon resources are child tables;
  - tags (branch ↔ post, ministry ↔ post) are join tables;
  - lookups (platforms, roles, pillar list, resource categories) are their own tables or checked enums, with the reason for each choice.
- For each table: which Studio screen edits it (from `STUDIO_SPEC.md`), which public pages read it, and how the "show only with content" rule is queried.
- Shared concerns, designed once:
  - revisions (history + restore);
  - soft delete ("Recently removed");
  - `created_at` / `updated_at` / `updated_by`;
  - publish status + scheduled publish;
  - the media table (originals, crops, focal point, consent fields, where used);
  - ordering (`position` columns) for every reorderable list;
  - slugs (unique, stable URLs).
- An **ER diagram** (Mermaid) and a short "why it's shaped this way" section: any deliberate denormalisation (e.g. cached counts) must be justified.
- A mapping from every `src/data/*.json` field to its table and column (for the importer). Fields that are retired are listed as such.

**STOP.** Present the tables and wait. Dennis reviews them himself for normalisation. Apply his changes, then continue only on his OK.

## Gate 2: sign-in and roles (stop for review)
Write **`docs/AUTH_DESIGN.md`**, then **STOP** for Dennis.
- **Better Auth:** it is a TypeScript library that runs on a JavaScript server (Node/Bun), not inside PHP.
  - On cPanel it would mean running a separate Node.js app (only some hosts offer "Setup Node.js App") and having PHP trust its sessions through the shared database.
  - That is two runtimes to maintain for one login form.
  - Explain this plainly, with the host's actual capabilities checked if known.
- **Recommended: native PHP sign-in**, small and auditable:
  - `password_hash()` / `password_verify()` (Argon2id where available, else bcrypt);
  - server-side sessions with `HttpOnly`, `Secure`, `SameSite=Lax` cookies, regenerated on login;
  - CSRF tokens on every form;
  - login throttling and lock-out by account + IP;
  - password reset by a one-time, expiring, hashed token sent by email;
  - invitations instead of open sign-up;
  - optional **TOTP two-factor** for admins;
  - an audit log of sign-ins and changes.
- Mention the alternative of a vendored, well-known PHP auth library and why or why not.
- **Roles and permissions** as data (users, roles, and user ↔ branch scope). There are **only two kinds of user** (the church's decision, 2026-12-03):
  - **church editor:** the whole church: every screen, approving people, photos and stories, users and settings;
  - **branch editor:** one location: its page and its own announcements, updates, events and stories.

  Show a table of what each role can do on each Studio screen, matching the approved prototype.
- Where each table from Gate 1 is touched by auth (users, sessions, tokens, audit log), cross-referenced. The **audit log** is shown to church editors on the Users screen (who did what, when, filterable), as in the approved prototype.

## Then build (after both gates)
1. **Foundation:**
   - `app/` outside the web root: router, PDO, migrations, views, CSRF, sessions, rate limits, config + secrets outside `public_html`;
   - `public/`: front controller, `.htaccess`, assets, uploads with no script execution;
   - an **installer**, a Docker dev environment (PHP-Apache + MariaDB + Mailpit) and a zero-dependency test runner.
2. **Migrations** exactly as approved in Gate 1, and `bin/import-part-a.php` (JSON → DB, images re-encoded with GD, EXIF/GPS stripped; sample entries imported as drafts, not published).
3. **Public site port:** every page and partial **1:1** into PHP views with the same markup, classes and URLs:
   - the "show only with content" rule everywhere;
   - branch pages as SEO front doors (titles, descriptions, JSON-LD with address, phone and service times when known, sitemap, friendly redirects);
   - **diff-check** every Netlify URL against the PHP output.
4. **Auth** as approved in Gate 2.
5. **The Studio:** the approved C1 screens wired to the database, with:
   - autosave, revisions, "Recently removed", scheduled publishing;
   - the crop tool and image pipeline: srcset sizes in WebP/AVIF, focal point;
   - YouTube links: thumbnails downloaded and stored on our server;
   - Excel/CSV event import with the review screen;
   - the "We're live" link with auto-expiry;
   - role scopes enforced on the server, not just hidden in the UI.
6. **ChurchTrac** (only what the church's account offers, per `PART_C_DECISIONS.md`): connect-card link, and optionally events/announcements by iCal/RSS import on a cron, with manual Studio entries as the fallback.
7. **Launch on cPanel:**
   - a security review: OWASP walk-through, CSRF coverage, no string SQL, upload safety, headers/CSP, auth tests;
   - accessibility and performance re-check;
   - `docs/DEPLOY_CPANEL.md`: PHP version and extensions, database, mailbox + SPF/DKIM/DMARC, installer, cron, SSL;
   - the DNS move from Netlify (verify every sitemap URL);
   - backups and a restore test;
   - a staff handover guide;
   - a usability session with the people who will edit.

## Definition of done
- Both gates signed off; the schema in the code matches `DB_SCHEMA.md`.
- Every public URL matches Netlify; the Studio matches the approved prototype.
- Tests pass; the security review is written down.
- `docs/PROGRESS.md`, `docs/CLIENT_NOTES.md` and the handover guide are updated.
- Commit locally. Do not push.
