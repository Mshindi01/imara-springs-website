# Imara Springs Life Chapel: website

The website for **Imara Springs Life Chapel**, one church with many homes (ImaraLIFE · SyokimauLIFE · EmbakasiLIFE · NarokLIFE). *Fervent · Faithful · Fearless.*

A static site built by our own zero-dependency Node script, hosted on **Netlify** for client previews (Parts A–B), moving to cPanel + a CMS later (Part C). See [docs/ROADMAP.md](docs/ROADMAP.md).

## Run it

Needs Node 20+ (Netlify uses 22).

```bash
npm install        # installs lucide-static, the only (dev) dependency
npm run dev        # build + watch + live reload → http://localhost:4000/
npm run build      # src/ → dist/
npm run check      # links, alt text, meta, contrast, privacy rules… (must be clean)
npm run icons      # rebuild the icon sprite after editing src/assets/icons/icons.json
npm run og         # re-render the 1200×630 share image (needs Chrome; set CHROME_PATH if not found)
THEME_FILE=docs/theme-examples/river.json npm run build   # preview another theme of the year
python tools/subset-fonts.py <originals>                  # re-trim the fonts (dev only, needs fonttools)
```

## Where things live

| What | Where |
|---|---|
| Content (text, branches, pillars, people, …) | `src/data/*.json` (unknowns are `[CONFIRM]`) |
| Theme of the year (accent / deep / sky colours) | `src/data/theme.json` |
| Pages | `src/pages/**/*.page.mjs` |
| Generated pages (branches, stories, events) | `src/templates/*.mjs` |
| Shared pieces (layout, head, icon, …) | `src/partials/*.mjs` |
| Styles, scripts, fonts, icons, images | `src/assets/` |
| Build, dev server, checks | `tools/` |
| Netlify settings | `netlify.toml` |

## Docs

- [CLAUDE.md](CLAUDE.md): project rules (read first)
- [docs/DEPLOY_NETLIFY.md](docs/DEPLOY_NETLIFY.md): how to push and deploy
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) · [docs/CONTENT.md](docs/CONTENT.md) · [docs/PRIVACY.md](docs/PRIVACY.md)
- [docs/PROGRESS.md](docs/PROGRESS.md): what's done, what's next, and the `[CONFIRM]` register
- [docs/CLIENT_NOTES.md](docs/CLIENT_NOTES.md): plain-language updates for the church ("Start here" for reviewers)
- Client kit: [FEEDBACK_TEMPLATE](docs/FEEDBACK_TEMPLATE.md) · [QUESTIONS_FOR_THE_CHURCH](docs/QUESTIONS_FOR_THE_CHURCH.md) · [PART_C_DECISIONS](docs/PART_C_DECISIONS.md) · [THEME_OF_THE_YEAR](docs/THEME_OF_THE_YEAR.md)
- [docs/A11Y_REPORT.md](docs/A11Y_REPORT.md) · [docs/IMAGES.md](docs/IMAGES.md) (adding photos)
- [imara-springs-plan/](imara-springs-plan/): the phase-by-phase build prompts

## Licences

Fonts: Source Serif 4, Montserrat and Pinyon Script (SIL Open Font License 1.1, see `src/assets/fonts/OFL-*.txt`). Icons: Lucide (ISC, see `src/assets/icons/LICENSE-lucide.txt`).
