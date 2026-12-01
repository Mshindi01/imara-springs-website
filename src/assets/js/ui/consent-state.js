// @ts-check
/**
 * consent-state.js: the visitor's cookie choice, shared by consent.js (the prompt) and
 * anything that may load third-party content after consent (bg-video.js).
 *
 * Stored in localStorage (not a cookie) as "imara-consent":
 *   { v: 1, media: boolean, analytics: boolean, date: "YYYY-MM-DD" }
 *   media     = "Videos & maps" (YouTube, Google Maps)
 *   analytics = not used yet; always false until analytics are added (Part C)
 * Bump VERSION when the categories change: everyone is asked again.
 */

export const VERSION = 1;
const KEY = 'imara-consent';

/** @typedef {{ v: number, media: boolean, analytics: boolean, date: string }} Consent */

/** The saved choice, or null if the visitor hasn't chosen (or storage is unavailable). @returns {Consent | null} */
export function getConsent() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    return value && value.v === VERSION ? value : null;
  } catch {
    return null;
  }
}

/** Has the visitor allowed videos & maps? */
export function mediaAllowed() {
  return Boolean(getConsent()?.media);
}

/**
 * Save a choice and tell the page (event "consent-change" on document, detail = the choice).
 * @param {{ media: boolean, analytics?: boolean }} choice
 */
export function setConsent({ media, analytics = false }) {
  /** @type {Consent} */
  const value = { v: VERSION, media, analytics, date: new Date().toISOString().slice(0, 10) };
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  document.dispatchEvent(new CustomEvent('consent-change', { detail: value }));
  return value;
}

/** Run cb now and whenever the choice changes. @param {(c: Consent | null) => void} cb */
export function onConsent(cb) {
  cb(getConsent());
  document.addEventListener('consent-change', (e) => cb(/** @type {CustomEvent<Consent>} */ (e).detail));
}
