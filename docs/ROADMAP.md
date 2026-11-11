# Imara Springs: Full Roadmap

> **Build Part A now** (a static draft on Netlify for the client to see), **iterate in Part B**, then **move to cPanel in Part C** as the client's wishes grow. Every part leaves a working site.

| Part | Runs on | Delivers | Phases |
|---|---|---|---|
| **A: Website draft** | Netlify | Every page, the pillars circle, our own animations, data-driven content, the theme of the year | A1–A6 |
| **B: Client rounds** | Netlify | Feedback → changes → redeploy, until sign-off | repeatable |
| **C: cPanel + CMS** | cPanel (PHP + MySQL) | Studio CMS (incl. a yearly palette editor), ChurchTrac announcements, newsletter, giving (provider TBD), forms, optional poster maker | C1–C7 |

```
A1 Foundations ─► A2 Design system & motion ─► A3 Home ─► A4 Pillars, Locations & Watch
   ─► A5 I'm New, Give, About, People, Resources, Ministries, Events, Stories ─► A6 Polish & client kit  ⏸
Part B rounds (repeat) ─► sign-off
C1 PHP migration ─► C2 Studio CMS + theme editor ─► C3 ChurchTrac & events ─► C4 Newsletter
   ─► C5 Giving ─► C6 Poster maker (optional) ─► C7 Launch on cPanel
```

## Part A (now)
- **A1 Foundations:** repo, zero-dep build, `url()`, theme.json → CSS variables, tokens, self-hosted fonts, Lucide sprite, check script, the Netlify config, and a placeholder page live.
- **A2 Design system & motion:** components, our own motion library (easing tokens, reveal, word-by-word "read-out", handwriting write-on, crossfades, carousels), the **pillars circle component**, and `/styleguide/`.
- **A3 Home:** the full home page from the approved sketch.
- **A4 Pillars, Locations & Watch:** `/pillars/` (the circle as the whole page vibe), `/locations/` + 4 generated branch pages (times, map facade, pastors, sermons, Dream Team that hides when empty, Give section, announcements), the Kisima/Compassion cards, and `/watch/` (choose your branch).
- **A5 Everything else:** `/im-new/` (church-wide welcome, the first-Sunday carousel, ChurchTrac card, newsletter form), `/give/`, About (history, vision & mission, statement of faith), Our People (lead pastors, pastorate with spouses, elders), Resources (policies), Ministries (carousel + calendar), Events, Stories & Socials, Privacy, 404.
- **A6 Polish & client kit:** accessibility, performance, SEO, the custom domain option, and CLIENT_NOTES + a feedback template. **⏸ Stop.**

## Part B (repeat)
`prompts/part-b-client-rounds/feedback-round.md` for each batch of feedback, and `brand-assets.md` when the official logo files, photos and documents arrive.

**Sign-off checklist before Part C:**
- [ ] Page list and copy approved
- [ ] Photos (with consent for any children)
- [ ] Service times, venues, pastors per branch
- [ ] Hosting confirmed (cPanel provider)
- [ ] **Payment provider chosen** (PesaPal / Flutterwave / Stripe)
- [ ] **Newsletter tool chosen**
- [ ] **ChurchTrac access:** what can be pulled (calendar/events/announcements feed, iframe/embed, or API key)
- [ ] Analytics wanted? (if yes → cookie consent in C2)
- [ ] Who edits the site (users and roles)
- [ ] Poster maker wanted? (C6)
- [ ] Domain

## Part C (later)
See `docs/LATER_CPANEL.md`. Same URLs as the static site, so moving from Netlify breaks nothing. `src/data/*.json` seeds the database.

## Decisions log
| Date | Decision |
|---|---|
| 2026-11-11 | Inspiration: Willow (strongest), Mariners (pillar circle, ways-in cards), Mavuno |
| 2026-11-11 | Colours: deep blue + touch of green + white (logo), with a yearly theme accent |
| 2026-11-11 | Get Connected → `/im-new/`, which holds the ChurchTrac card. I'm New is not in the nav; a "New here?" band appears on every page |
| 2026-11-11 | Sermons per branch (one YouTube channel each), shown on branch pages. `/watch/` is a branch chooser |
| 2026-11-11 | Giving: a Give page (write-up) + a Give section on every branch page. The provider is decided later |
| 2026-11-11 | No WhatsApp group links (privacy). No poster maker in Part A |
| 2026-11-11 | ERP = ChurchTrac (announcements later, sample data in Part A) |
| 2026-11-11 | No animation libraries: our own motion modules. Pillars circle: slow (8s), eased crossfades, pausable |
| 2026-11-11 | Hosting: ~~GitHub Pages~~ **Netlify** (Git-connected, deploys on push) for Parts A–B → cPanel in Part C. The draft site is `noindex` until launch (`site.allowIndexing`) |
