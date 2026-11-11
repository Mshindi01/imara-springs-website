# Accessibility report (end of Part A, 2026-11-11)

**Target:** WCAG 2.2 AA. **Result:** axe-core 4.10.3 reports **0 violations on all 17 page types**, and Lighthouse accessibility is **100 on every page type** (mobile). The keyboard, reduced-motion, no-JS and reflow checks below pass. A real screen-reader pass with NVDA or TalkBack by a person is still recommended before launch (see "Not yet tested").

## Automated
| Tool | How | Result |
|---|---|---|
| axe-core 4.10.3 | `npx @axe-core/cli@4.10.1 <url> …` (ad hoc, not a project dependency), headless Chrome, against the built site | **0 violations** on `/`, `/pillars/`, `/locations/`, a branch page (×2), `/watch/`, `/im-new/`, `/give/`, `/about/`, `/about/our-people/`, `/about/resources/`, `/ministries/`, `/events/`, an event page, `/stories/`, `/privacy/`, `/404.html`, `/styleguide/` |
| Lighthouse 12.6.1 (mobile) | every page type | Accessibility **100** everywhere |
| `npm run check` | every build (and on Netlify) | alt text, one `h1`, unique ids, `target=_blank` with `rel=noopener`, **16 text/background contrast pairs** computed with `theme.json` (≥ 4.5:1) |

**Fixed during this pass:**
1. **Duplicate landmark names.** The carousels were labelled like their section headings ("Our ministries" twice), so screen-reader users heard two identical regions. The carousels are now "Ministry highlights" and "Milestones".
2. **Scrollable regions out of reach.** A carousel track, and the sermon row on phones, could scroll without anything inside them being focusable (e.g. the "coming soon" ministry cards). Both can now take keyboard focus (`tabindex="0"`, labelled). In fade mode, which doesn't scroll, the track drops that tab stop.
3. **Styleguide event log contrast.** An invisible pillar label was layered over the log line, so axe measured its text against deep blue. The line now has its own background.
4. **Reflow at 320px.** The header (wordmark + Menu) was 16px too wide; it's smaller under 360px.
5. **About tabs.** On phones they now wrap instead of hiding "Statement of Faith" off-screen.

## Manual checks (headless Chrome via the DevTools protocol)
| Area | Checked | Result |
|---|---|---|
| **Skip link** | First Tab stop on every page; visible on focus; jumps to `<main>` | ✓ |
| **Focus order** | Skip link → logo → nav → Give → Get Connected → main content → footer | ✓ |
| **Header mega-menus** | Disclosure buttons (`aria-expanded`), Esc closes and returns focus, links reachable | ✓ (A2) |
| **Mobile menu** | Modal `<dialog>`: focus starts on Close, trapped inside, Esc closes, focus returns to Menu; without JS the Menu link goes to the footer nav | ✓ (A2) |
| **Pillars circle** | Dots are real buttons (`aria-pressed`, roving tabindex, ←/→, Home/End, Enter/Space); a pick announces the pillar (`aria-live`) only when a person picks; on `/pillars/` the hidden pillars are `inert` | ✓ |
| **Auto-advance (WCAG 2.2.2)** | Visible **Pause/Play** button; also pauses on hover, focus within, hidden tab and off-screen; stops for good when someone picks a pillar; never auto-advances with reduced motion | ✓ |
| **Carousels** | `aria-roledescription="carousel"`/`"slide"`, "n of N" labels, prev/next buttons, dots with labels, live counter, ←/→ keys; fade mode makes hidden slides `inert`; no autoplay | ✓ |
| **Dialogs** | Give-now, pastor bios, lightbox: native `<dialog>` (focus trap, Esc), Close button focused first, focus returns to the opener, backdrop click closes, ←/→ in the lightbox | ✓ |
| **Facades** | YouTube/Maps are real buttons with names ("Play: Latest message", "Show map: …"), a note that loading may set cookies, the iframe gets a title and focus after loading | ✓ |
| **Forms** | Visible labels, required marked in text and `required`, errors linked with `aria-describedby` + `aria-invalid`, focus moves to the first error, the "coming soon" result is announced (`role="status"`) | ✓ |
| **Tabs (About)** | ARIA tablist, ←/→/Home/End, deep links `#history`/`#vision`/`#faith`; without JS every panel shows under its own heading | ✓ |
| **Filter chips (Events, Home)** | `aria-pressed` buttons in a labelled group; without JS hidden and every item shown | ✓ |
| **Read-out headlines** | The full sentence stays in the DOM once (`.sr-only`); animated words are `aria-hidden`, so screen readers read it once, normally | ✓ |
| **Write-on script** | Real text in the DOM (the SVG is `aria-hidden`); never below 26px | ✓ |
| **Contrast (incl. theme.json)** | 16 pairs, computed at build; the two example themes also pass | ✓ |
| **200% zoom** (viewport 640px) | No horizontal scrolling on any page | ✓ |
| **320px reflow** (WCAG 1.4.10) | No horizontal scrolling on any page (decorative circles are clipped) | ✓ |
| **Reduced motion** (OS setting and the styleguide switch) | Nothing hidden, no auto-advance, no drift, instant swaps, read-out and write-on skipped | ✓ |
| **JavaScript off** | All content visible: pillars stacked with anchors, carousels become scroll rows, tabs stacked, all events, branch Give note inline, forms' submit disabled (nothing can be sent) | ✓ |
| **Target size (2.5.8)** | Buttons ≥ 44px tall; pillar dots have a 46px hit area | ✓ |
| **Language** | `lang="en-KE"` | ✓ |

## Not yet tested / recommendations
- **A person using a real screen reader** (NVDA + Chrome on Windows, TalkBack on Android) should walk the I'm New page, the pillars circle and a branch page before launch. The ARIA structure has been reviewed in code and checked with axe, but not listened to.
- **Real photos need real alt text.** `photos.json` requires an `alt` for each photo; describe the moment ("Worship team leading songs at SyokimauLIFE"), not "image".
- **PDFs** (Part B) should be tagged, accessible PDFs where possible.
- **Third-party content** (YouTube, Google Maps, ChurchTrac's form) is outside our control; it only loads after a click, in a new tab or a titled frame.
