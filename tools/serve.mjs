// @ts-check
/**
 * Local static server for dist/ that behaves like Netlify:
 *  - serves under basePath (BASE_PATH env or site.json; "" by default)
 *  - /x/ → x/index.html, /x → 301 /x/, unknown paths → 404.html with status 404
 *  - no caching, so you always see the latest build
 *
 *   node tools/serve.mjs            serve dist/ as it is
 *   node tools/serve.mjs --watch    also rebuild on changes and live-reload the browser (npm run dev)
 *
 * PORT env changes the port (default 4000).
 */
import http from 'node:http';
import { existsSync, statSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { DIST, ROOT, loadData } from './lib/shared.mjs';
import { normaliseBasePath } from '../src/lib/url.mjs';

const PORT = Number(process.env.PORT || 4000);
const WATCH = process.argv.includes('--watch');
const data = await loadData();
const basePath = normaliseBasePath(process.env.BASE_PATH ?? data.site.basePath);

/** @type {Record<string, string>} */
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.ics': 'text/calendar; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

/* ───────────── live reload (Server-Sent Events) ───────────── */

const RELOAD_EVENTS = '/__reload';
const RELOAD_SCRIPT = '/__reload.js';
const RELOAD_JS = `// Dev only: injected by tools/serve.mjs --watch\nnew EventSource('${RELOAD_EVENTS}').addEventListener('reload', () => location.reload());\n`;
/** @type {Set<http.ServerResponse>} */
const clients = new Set();

function broadcastReload() {
  for (const res of clients) res.write('event: reload\ndata: now\n\n');
}

setInterval(() => {
  for (const res of clients) res.write(': ping\n\n');
}, 25_000).unref();

/* ───────────────────────── server ───────────────────────── */

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url ?? '/', 'http://localhost');

  if (WATCH && requestUrl.pathname === RELOAD_EVENTS) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(': connected\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (WATCH && requestUrl.pathname === RELOAD_SCRIPT) {
    res.writeHead(200, { 'Content-Type': TYPES['.js'], 'Cache-Control': 'no-store' });
    res.end(RELOAD_JS);
    return;
  }

  let path;
  try {
    path = decodeURIComponent(requestUrl.pathname);
  } catch {
    return notFound(req, res);
  }

  if (basePath) {
    if (path === '/' || path === basePath) return redirect(res, `${basePath}/`);
    if (!path.startsWith(`${basePath}/`)) return notFound(req, res);
    path = path.slice(basePath.length);
  }

  // Netlify-style redirects (dist/_redirects, generated from site.json "redirects").
  const moved = redirectsFor(requestUrl.pathname);
  if (moved) return redirect(res, moved);

  let file = normalize(join(DIST, path));
  if (file !== DIST && !file.startsWith(DIST + sep)) return notFound(req, res);

  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) return redirect(res, `${requestUrl.pathname}/${requestUrl.search}`);
    file = join(file, 'index.html');
  }
  if (!existsSync(file) || !statSync(file).isFile()) return notFound(req, res);

  return sendFile(req, res, file, 200);
});

/**
 * The target for a path listed in dist/_redirects ("from to 301" lines), if any.
 * @param {string} pathname
 */
function redirectsFor(pathname) {
  const file = join(DIST, '_redirects');
  if (!existsSync(file)) return null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const [from, to] = line.trim().split(/\s+/);
    if (from && !from.startsWith('#') && from === pathname) return to;
  }
  return null;
}

/**
 * @param {http.ServerResponse} res
 * @param {string} location
 */
function redirect(res, location) {
  res.writeHead(301, { Location: location, 'Cache-Control': 'no-store' });
  res.end();
}

/**
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 */
async function notFound(req, res) {
  const page = join(DIST, '404.html');
  if (existsSync(page)) return sendFile(req, res, page, 404);
  res.writeHead(404, { 'Content-Type': TYPES['.txt'] });
  res.end('404: not found (and dist/404.html is missing; run the build)');
}

/**
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 * @param {string} file
 * @param {number} status
 */
async function sendFile(req, res, file, status) {
  const type = TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream';
  /** @type {Record<string, string>} */
  const headers = { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Accept-Encoding' };
  // Compress text like Netlify does, so local Lighthouse numbers are realistic.
  const compressible = /^(text\/|application\/(json|xml|manifest)|image\/svg)/.test(type);
  const gzip = compressible && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''));

  let body = await readFile(file);
  if (type.startsWith('text/html') && WATCH) {
    body = Buffer.from(body.toString('utf8').replace('</body>', `<script src="${RELOAD_SCRIPT}"></script>\n</body>`));
  }
  if (gzip) {
    body = gzipSync(body);
    headers['Content-Encoding'] = 'gzip';
  }
  headers['Content-Length'] = String(body.length);
  res.writeHead(status, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

server.listen(PORT, () => {
  console.log(`\n  Imara Springs dev server → http://localhost:${PORT}${basePath}/\n`);
});

/* ───────────────────────── watch ───────────────────────── */

if (WATCH) {
  const child = spawn(process.execPath, [join(ROOT, 'tools/build.mjs'), '--watch'], {
    env: { ...process.env, IMARA_DEV: '1', PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  let buffer = '';
  child.stdout?.on('data', (chunk) => {
    process.stdout.write(chunk);
    buffer += chunk.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    if (lines.some((line) => line.includes('[watch] build ok'))) broadcastReload();
  });
  const stop = () => {
    child.kill();
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
} else if (!existsSync(DIST)) {
  console.warn('  dist/ does not exist yet. Run `npm run build` (or use `npm run dev`).');
}
