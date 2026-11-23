# The theme of the year

Each year Imara Springs has a theme, and the website can wear that year's colours. Three colours change; everything else (the logo, which always keeps its own colours, the green "new here" touches, text and layout) stays the same, so the site is always recognisably Imara Springs. (The "Current" screenshots below were taken before round 1, with the earlier near-logo colours.)

| Colour | Where it shows |
|---|---|
| **accent** | The main buttons (Get Connected), highlights, the pillar "Connect" dot |
| **deep** | Headlines, dark sections, the footer, the hero tint |
| **sky** | Decorative touches: dashed circles, the "Belong" dot, soft glows |

## Changing it (Parts A and B: one file)

Edit `src/data/theme.json`:

```json
{
  "year": 2027,
  "name": "Your theme name",
  "accent": "#9DCB3B",
  "deep": "#1C2E55",
  "sky": "#25B4E5",
  "heroImage": "images/placeholders/hero.svg",
  "tagline": "Fervent · Faithful · Fearless"
}
```

Then `npm run build && npm run check`. The check computes the contrast of **every text-and-background pair** with the new colours (16 pairs, WCAG AA 4.5:1) and **fails the build** if any becomes hard to read, naming the pair to fix. So a colour that would make the site hard to read never goes live.

**Try a theme without changing anything:**

```bash
THEME_FILE=docs/theme-examples/sunrise.json npm run build
THEME_FILE=docs/theme-examples/sunrise.json npm run check
npm run dev   # look around; run a normal `npm run build` to go back
```

(On Windows PowerShell: `$env:THEME_FILE='docs/theme-examples/sunrise.json'; npm run build`.)

## In Part C (the CMS)

The site editor will have a **Theme of the year** screen: pick the three colours and the name, see a live preview, and save. The same contrast check runs before it can be published.

## Examples for the church to look at

Both pass every contrast check. These are only examples to show how flexible it is: the 2027 colours are the church's choice.

| Theme | accent | deep | sky | Home | Pillars |
|---|---|---|---|---|---|
| **Current** (the exact logo colours, since round 1) | `#9DCB3B` | `#1C2E55` | `#25B4E5` | [home-current.jpg](theme-examples/home-current.jpg) | [pillars-current.jpg](theme-examples/pillars-current.jpg) |
| **Sunrise** (warm gold on deep plum) | `#F2B33D` | `#2E1A47` | `#F08A5D` | [home-sunrise.jpg](theme-examples/home-sunrise.jpg) | [pillars-sunrise.jpg](theme-examples/pillars-sunrise.jpg) |
| **River** (aqua on deep teal) | `#46D3BE` | `#0F3B3F` | `#7CC6F0` | [home-river.jpg](theme-examples/home-river.jpg) | [pillars-river.jpg](theme-examples/pillars-river.jpg) |

**Tips for choosing:** the accent sits behind dark text on buttons, so it should be bright (a light green, gold, aqua, coral…). The deep colour carries white text, so it should be very dark. Sky is only decorative.
