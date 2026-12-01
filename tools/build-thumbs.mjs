// @ts-check
/**
 * YouTube thumbnails, self-hosted (dev time only; the images are committed):
 *   every YouTube link or sermon id in src/data/*.json  →  src/assets/images/video/<id>.jpg
 *   (sermons, live links, and media slots that hold a video: heroes, articles, announcements)
 *
 * Why: nothing loads from YouTube before consent or a click (PRIVACY.md §2). Showing
 * YouTube's own thumbnail (i.ytimg.com) would contact YouTube on page load, so we
 * download each thumbnail once, here, and serve our own copy: the sermon facades and
 * the stills of background videos (partials/media.mjs) use it.
 *
 * Tries maxresdefault (1280×720), then hq720, then hqdefault. When Python + Pillow are
 * installed the image is resized to 960px wide (≈ 60–120 KB); otherwise it is kept as is.
 * Existing files are skipped (pass --force to refresh).
 * In Part C the Studio does this automatically when a sermon link is added.
 *
 *   npm run thumbs
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT, loadData } from './lib/shared.mjs';
import { youtubeId } from '../src/lib/youtube.mjs';

const OUT = join(ROOT, 'src/assets/images/video');
const SIZES = ['maxresdefault', 'hq720', 'hqdefault'];
const force = process.argv.includes('--force');

/** @param {string} id */
async function download(id) {
  for (const size of SIZES) {
    const res = await fetch(`https://i.ytimg.com/vi/${encodeURIComponent(id)}/${size}.jpg`);
    // YouTube answers a missing size with a tiny grey placeholder (120×90, ~1 KB).
    if (!res.ok) continue;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length < 5000) continue;
    return { bytes, size };
  }
  return null;
}

/** Resize to 960px wide with Pillow when available. @param {string} file */
function shrink(file) {
  const py = 'import sys;from PIL import Image;p=sys.argv[1];im=Image.open(p).convert("RGB");w=960;im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if im.width>w else im;im.save(p,"JPEG",quality=82,optimize=True,progressive=True)';
  return spawnSync('python', ['-c', py, file], { stdio: 'pipe', timeout: 60000 }).status === 0;
}

async function main() {
  const data = await loadData();
  /** @type {Set<string>} */
  const found = new Set();
  // Walk every data file: sermon ids ({ "id": "…" } inside youtube.latest) and any string that is a YouTube link.
  const walk = (/** @type {unknown} */ value, /** @type {boolean} */ sermons = false) => {
    if (typeof value === 'string') {
      if (/youtu.?be/i.test(value)) {
        const id = youtubeId(value);
        if (id) found.add(id);
      }
    } else if (Array.isArray(value)) {
      value.forEach((v) => walk(v, sermons));
    } else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) {
        if (sermons && k === 'id' && typeof v === 'string') found.add(v);
        else walk(v, sermons || k === 'latest');
      }
    }
  };
  walk(data);
  const ids = [...found];
  await mkdir(OUT, { recursive: true });
  let added = 0;
  for (const id of ids) {
    const file = join(OUT, `${id}.jpg`);
    if (existsSync(file) && !force) continue;
    const got = await download(id);
    if (!got) {
      console.warn(`  ! ${id}: no thumbnail found (the facade keeps the placeholder)`);
      continue;
    }
    await writeFile(file, got.bytes);
    const resized = shrink(file);
    console.log(`  + ${id}.jpg (${got.size}${resized ? ', resized' : ''}, ${Math.round(statSync(file).size / 1024)} KB)`);
    added++;
  }
  console.log(`✓ thumbs: ${added} new, ${ids.length} video${ids.length === 1 ? '' : 's'} in src/data → src/assets/images/video/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
