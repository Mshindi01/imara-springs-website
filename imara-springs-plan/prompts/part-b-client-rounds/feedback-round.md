# Part B: Client Feedback Round (reuse every time)

> Paste below the line, then paste the client's feedback underneath. Copy any new files (photos, documents, logo) into `inbox/` in the repo and attach them to the chat too.

---

Read `CLAUDE.md`, `docs/PROGRESS.md`, `docs/CLIENT_NOTES.md` and `docs/PRIVACY.md`. We're in **Part B: a client round**.

1. **Sort** every point into a table: # · Page/section · Type (`content` data edit / `design` token or component / `new` section or page / `question` / `part-c` = needs backend) · What I'll do · Effort (S/M/L).
2. **Ask** me about anything unclear before changing it. Anything needing a backend (payments, ChurchTrac feed, newsletter, forms that store data) → log it in ROADMAP's Part C list instead of building it.
3. After I confirm: **apply** the changes. Content in `src/data/*.json` first, design through tokens/components/theme.json (no one-off styles), new sections as reusable partials. Keep pages short.
4. **Process `inbox/`:** photos → WebP/AVIF sizes in `src/assets/images/` (strip metadata, add to `photos.json` with alt text and consent), PDFs → `src/assets/docs/` + `resources.json`.
5. `build` + `check` clean, verify the changed pages at 375 and 1280px, **commit locally (don't push)**.
6. Add a dated "What changed" entry to `docs/CLIENT_NOTES.md`, and update the `[CONFIRM]` register and the ROADMAP sign-off checklist.

Client feedback:
```
<paste here>
```
