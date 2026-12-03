# Imara Springs: Content & Structure

> Source: the client meeting notes (Pst Aluma) and the approved sketch. **Never invent** names, times, venues, history, bios or numbers. Draft microcopy is fine where marked `[Draft]`. Unknowns are `[CONFIRM]` and go in PROGRESS.md.

## 1. Identity
| Field | Value |
|---|---|
| Name | **Imara Springs Life Chapel** ("ImaraSprings" wordmark) |
| Tagline (logo) | **Fervent · Faithful · Fearless** |
| Lead pastors | **Pst Aluma** and **Pst Muthengi** |
| Branches | **ImaraLIFE · SyokimauLIFE · EmbakasiLIFE · NarokLIFE** |
| Family institutions | **Kisima Christian School**: https://www.kisimalife.co.ke/ · **Compassion Ministries**: website `[CONFIRM link]` |
| ChurchTrac link | https://imarasprings.churchtrac.com/card/45: the connect card on `/im-new/`, and every other ChurchTrac sign-up ("I'd like to serve"…), decided 2026-12-03 |
| Pillars | **Connect · Follow · Belong · Grow · Go** (`[CONFIRM]` order + one-line meaning of each from the pastors) |

## 2. Navigation
- **Header:** Locations ▾ · Our Pillars ▾ · Ministries · Watch · Events · About ▾ · **Give** · **Get Connected** (→ `/im-new/`)
- **About ▾:** History · Vision & Mission · Our People · Resources · Stories & Socials
- **Not in the nav:** I'm New. It's reached from every Get Connected button, the "New here?" band on every page, and the Home "ways in" card.
- **Footer:** Visit (Locations, service times) · About · Get involved (Pillars, Ministries, Events, Give) · Resources & policies · © + Privacy & data protection.

## 3. Pages & sections (from the approved sketch)

### Home `/`
1. **Hero:** the **stacked logo** (white, centred; it replaced the eyebrow, 2026-12-01), headline **"Find your place in God's family."** `[Draft]`, the logo lettering *Fervent | Faithful | Fearless* (writes on letter by letter), buttons **Get Connected** + **Find a location**. Behind it: a photo **or** a YouTube video (silent, after cookie consent).
2. **Ways in** (4 overlapping cards): I'm new here · Find a location · Watch a sermon (→ `/watch/`) · Give.
3. **Join us this Sunday:** branch chips → `[service times] · [venue]` + "Directions & details" → the branch page.
4. **Pillars circle** + "Connect. Follow. Belong. Grow." + **Take your next step** → `/pillars/`.
4b. **Numbers speak** (metrics): a statement + glass cards with rolling numbers (**500+ lives given to Christ**); any number of items.
5. **"New here?" band.**
6. **What's happening:** 1 featured + 2 announcements (sample data labelled "from ChurchTrac" until Part C) + "Full calendar →".
7. **Missed Sunday?** (deep band): "Every branch shares its own messages" + 4 branch buttons → `/locations/<slug>/#sermons`.
8. **Our ministries** carousel, with **I'd like to serve** (→ the ChurchTrac link) (Children, Youth, Women, Men, Worship, Couples & Family: `[CONFIRM list]`).
9. **One church. Many homes.:** 4 location cards + the Kisima & Compassion stand-out cards.
10. **Stories of changed lives:** a short intro + a socials grid (click-to-load embeds later).
11. ~~Stay in the loop newsletter form~~ Removed (2026-11-23): the closing **Get Connected** call to action leads to I'm New, which already has the newsletter ("Get the welcome emails").
12. **Big CTA:** "Your next step starts with hello." + Get Connected.
13. Footer.

### Our Pillars `/pillars/`
The **circle is the page's vibe**: a large circle at the top (left), with the title "Four steps. One journey." on the right. Selecting a dot reveals that pillar below: heading + script tagline, write-up, Scripture `[CONFIRM]`, 3 "ways to take this step" cards, a **round photo gallery** (4 circles), and a pill-shaped deep CTA band with Get Connected. Decorative dashed circles drift at the page edges. Deep links: `/pillars/#connect` etc. Without JS: all four sections stacked. Pillar write-ups are `[Draft]` until the pastors confirm them.

### Locations `/locations/` + `/locations/<slug>/` (generated from `locations.json`)
- The hub: "One church. Many homes." + branch chips/cards + Kisima & Compassion stand-out cards.
- **Each branch page:**
  - Name + a short welcome from the location pastors `[CONFIRM]`.
  - Service times + venue `[CONFIRM]`.
  - Buttons: **Get directions** · **Watch sermons** (#sermons) · **Give to <branch>** (#give).
  - Map (click-to-load).
  - Pastors (with spouses).
  - **Sermons** from the branch's YouTube channel (click-to-load, the latest 3: Part A uses `[CONFIRM channel URL]` + placeholders).
  - **The Dream Team** (section **hidden automatically when the list is empty**).
  - Happening at <branch> (announcements/events filtered by branch).
  - **Give to <branch>** (deep gradient card: write-up + "Give now" placeholder + "Why we give" → `/give/`).
  - The "New here?" band.
- **No WhatsApp group links.**

### Watch `/watch/`
"Choose your branch to watch the latest message": 4 big branch cards → `/locations/<slug>/#sermons`.

### I'm New `/im-new/`
- **Hero:** "You're welcome here." + a church-wide welcome (kept general) `[Draft]`: *"Whoever you are and wherever you're coming from, there's a seat saved for you. We're one church family across many homes, and we'd love to get to know you."* Signed in script: *— Your Imara Springs family* (write-on). Photo: **the church family together on a Sunday**. Buttons: Get Connected (#connect) · Find a location.
- **Your first Sunday** carousel (4 slides, each a different layout):
  1. **Arrive:** a full-width but short photo (≈380px) with text overlay: "We'll be looking out for you."
  2. **Worship:** text left, photo right: "Come as you are."
  3. **Kids:** photo left, text right: "Your kids will love it too."
  4. **Get connected:** deep slide: "Let's stay in touch." Someone from the Dream Team will reach out to get to know you. Button → ChurchTrac card.
- **Get connected** (#connect): the ChurchTrac card button (opens in a new tab, with a note "opens our connect card") + "Get the welcome emails" newsletter form (not connected yet).
- **Find your nearest location** strip.

### Give `/give/`
- Willow-style write-up: hero "Generosity changes everything.", "Why we give" (pastors' write-up `[CONFIRM]`, 2 Corinthians 9:7 in the church's translation `[CONFIRM]`), "Where your giving goes" (Branches · Kisima · Compassion · Missions & growth), a link to the Finance Policy, **"Ways to give" → choose your location**, and a FAQ (tithe vs offering, giving to a branch/ministry, how money is reported).
- **No providers, paybills or payment forms in Part A.**

### About
- `/about/`: **History** `[CONFIRM]` (a timeline), **Vision & Mission** `[CONFIRM]`, **Statement of Faith** summary `[CONFIRM]`.
- `/about/our-people/`: **Lead Pastors** (Pst Aluma & Pst Muthengi, with spouses, a featured detailed bio), **the Pastorate** (a gallery: detailed bios for some, short for others, spouses included, an "Executive Pastor" tag where applicable), **Elders**.
- `/about/resources/`: Our Constitution · Our Finance Policy · Data Protection Policy · Statement of Faith (+ vision). PDF cards (`[CONFIRM files]`).
- `/stories/`: **Stories & Socials** (Mariners-style): featured stories in a carousel, then 3 story cards with a "See more stories" toggle for the rest; then each location's social accounts (chips per location; no church-wide accounts). No social feed (dropped 2026-12-02).

### Ministries `/ministries/`
Carousel + grid of ministries (each with a short description, who it's for, when it meets `[CONFIRM]`) + **Ministry calendar** (from `events.json`, filter "ministry").

### Events `/events/`
Upcoming events + announcements (month list, filter by branch/ministry, featured first). Sample data in Part A, from ChurchTrac in Part C.

### Privacy `/privacy/`
Plain language: what the site collects (Part A: nothing; the newsletter form isn't connected), click-to-load embeds, the Kenya Data Protection Act 2019, a link to the Data Protection Policy PDF.

## 4. Microcopy tone
Warm, confident, simple. Short sentences. Strong verbs on buttons: **Get Connected · Find a location · Start here · Take your next step · Watch sermons · Give to <branch>**.
