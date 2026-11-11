# Adding photos

Real photos replace the "Photo coming soon" placeholders through `src/data/photos.json`. No image tools are part of the build (no `cwebp`/`avifenc` on this machine), so photos are exported by hand with **Squoosh** (free, in the browser, nothing uploaded): <https://squoosh.app>.

## 1. Check the photo
- **Consent:** anyone recognisable has agreed; **children only with a parent's consent, never named** (PRIVACY.md §3).
- **No location data:** Squoosh strips EXIF/GPS on export. `npm run check` also fails on GPS data in JPEG, PNG and WebP.

## 2. Export three widths in three formats (Squoosh)
For a photo called `sunday-worship`:

| Width | AVIF (quality ~50) | WebP (quality ~75) | JPEG (MozJPEG, quality ~75) |
|---|---|---|---|
| 480 | `sunday-worship-480.avif` | `sunday-worship-480.webp` | `sunday-worship-480.jpg` |
| 960 | `sunday-worship-960.avif` | `sunday-worship-960.webp` | `sunday-worship-960.jpg` |
| 1600 | `sunday-worship-1600.avif` | `sunday-worship-1600.webp` | `sunday-worship-1600.jpg` |

In Squoosh: open the photo → *Resize* (width) → pick the format and quality → download. Repeat per width and format. Keep each file **under 300 KB** (`check` enforces it). Put them in `src/assets/images/photos/`.

## 3. Register it in `src/data/photos.json`

```json
{
  "id": "sunday-worship",
  "file": "images/photos/sunday-worship.jpg",
  "widths": [480, 960, 1600],
  "width": 1600,
  "height": 1067,
  "alt": "The congregation worshipping on a Sunday morning at ImaraLIFE",
  "children": false,
  "consent": true
}
```

- `file` is the base name: the site uses `sunday-worship-<width>.<format>` from `widths` and serves AVIF, then WebP, then JPEG (`<picture>` + `srcset`), so phones download the small one.
- `width`/`height` are the 1600px export's size (stops the page jumping while it loads).
- A missing file **fails the build** with its name.

## 4. Use it
Point a data field at the id, e.g. `"image": "sunday-worship"` for a branch in `locations.json`, `"photos": ["…"]` for a pillar, or `hero.image` in `imnew.json`.
