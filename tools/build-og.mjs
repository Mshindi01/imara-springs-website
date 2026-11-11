// @ts-check
/**
 * Renders the branded share image (dev time; the PNG is committed):
 *   → src/assets/images/og-default.png  (1200×630)
 *
 * Social apps (WhatsApp, Facebook, X, LinkedIn) need a PNG/JPG, not SVG, so we draw
 * an HTML card with our fonts and tokens and screenshot it with headless Chrome.
 * Re-run after the theme of the year or the logo changes:
 *
 *   npm run og            (CHROME_PATH=… to point at Chrome if it isn't found)
 */
import { writeFile, mkdtemp, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { ROOT, SRC, loadData, resolvedTokens } from './lib/shared.mjs';

const OUT = join(SRC, 'assets/images/og-default.png');
const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

/** @param {string} s */
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

async function main() {
  const chrome = CANDIDATES.find((p) => p && existsSync(p));
  if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH to your Chrome executable.');

  const { site, locations } = await loadData();
  const t = await resolvedTokens();
  const font = (/** @type {string} */ f) => pathToFileURL(join(SRC, 'assets/fonts', f)).href;

  const page = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Montserrat";font-weight:400 700;src:url("${font('montserrat.woff2')}")}
@font-face{font-family:"Pinyon Script";src:url("${font('pinyon-script.woff2')}")}
@font-face{font-family:"Source Serif 4";font-weight:600 800;src:url("${font('source-serif-4-roman.woff2')}")}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;display:grid;place-content:center;justify-items:center;gap:18px;text-align:center;color:${t['on-deep']};
 font-family:Montserrat,sans-serif;
 background:radial-gradient(700px 380px at 92% -10%, color-mix(in srgb, ${t.sky} 35%, transparent), transparent 70%),
            radial-gradient(520px 320px at 0% 110%, color-mix(in srgb, ${t.accent} 30%, transparent), transparent 70%),
            linear-gradient(155deg, ${t['blue-700']}, ${t.deep} 65%)}
.orbit{position:absolute;width:860px;height:860px;left:50%;top:50%;transform:translate(-50%,-50%);border:3px dashed color-mix(in srgb, white 14%, transparent);border-radius:50%}
.dot{position:absolute;width:22px;height:22px;border-radius:50%}
.word{font-weight:700;font-size:112px;letter-spacing:-3px;color:white;line-height:1}
.sub{font-weight:600;font-size:24px;letter-spacing:9px;text-transform:uppercase}
.script{font-family:"Pinyon Script";font-size:62px;color:${t['on-deep-accent']};line-height:1.3}
.branches{display:flex;gap:12px;margin-top:10px}
.branches span{padding:8px 20px;border:2px solid color-mix(in srgb, white 30%, transparent);border-radius:99px;font-weight:600;font-size:22px;color:white}
</style></head><body>
<div class="orbit"></div>
<span class="dot" style="left:178px;top:170px;background:${t.accent}"></span>
<span class="dot" style="right:170px;bottom:150px;background:${t.sky}"></span>
<span class="dot" style="right:262px;top:66px;background:${t.teal};width:16px;height:16px"></span>
<div class="word">${esc(site.wordmark)}</div>
<div class="sub">Life Chapel</div>
<div class="script">${esc(site.tagline)}</div>
<div class="branches">${locations.branches.map((b) => `<span>${esc(b.name)}</span>`).join('')}</div>
</body></html>`;

  const dir = await mkdtemp(join(tmpdir(), 'imara-og-'));
  const html = join(dir, 'og.html');
  await writeFile(html, page);
  const result = spawnSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      `--user-data-dir=${join(dir, 'profile')}`,
      '--window-size=1200,630',
      '--virtual-time-budget=4000',
      `--screenshot=${OUT}`,
      pathToFileURL(html).href,
    ],
    { stdio: 'pipe', timeout: 60000 }
  );
  await rm(dir, { recursive: true, force: true }).catch(() => {});
  if (!existsSync(OUT)) throw new Error(`Chrome did not write the image (${result.stderr?.toString().slice(0, 300)})`);
  const { size } = await stat(OUT);
  console.log(`✓ og: ${OUT.replace(ROOT, '').replace(/\\/g, '/')} (${Math.round(size / 1024)} KB)`);
}

main().catch((error) => {
  console.error(`✗ og: ${error.message}`);
  process.exit(1);
});
