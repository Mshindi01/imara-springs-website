// @ts-check
/**
 * YouTube helpers (build time). The CMS (Part C) will store whatever link the church
 * pastes, so accept every common form:
 *   https://youtu.be/ID · https://www.youtube.com/watch?v=ID · https://www.youtube.com/live/ID
 *   https://www.youtube.com/embed/ID · https://m.youtube.com/watch?v=ID
 * Only real links count: a bare 11-character string is NOT treated as a video id,
 * because photo keys like "small-group" or "tile-accent" are 11 characters too.
 */

const ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * The video id from a YouTube link, or null.
 * @param {string | null | undefined} link
 */
export function youtubeId(link) {
  const value = String(link ?? '').trim();
  if (!value) return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, '');
  if (host === 'youtu.be') return check(url.pathname.slice(1).split('/')[0]);
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const v = url.searchParams.get('v');
    if (v) return check(v);
    const [, kind, id] = url.pathname.split('/');
    if (['live', 'embed', 'shorts', 'v'].includes(kind)) return check(id);
  }
  return null;
}

/** @param {string | undefined} id */
const check = (id) => (id && ID.test(id) ? id : null);

/** The watch page on YouTube (opens in a new tab). @param {string} id */
export const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
