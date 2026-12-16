// Cookie consent, stored in localStorage. Analytics must go through `readConsent()` or the `gp:consent` event.

const KEY = 'gp-cookie-consent';
const MAX_AGE_MONTHS = 6; // Matches the duration announced in `cookies.prefsBody`.

/** Fired on `window` with a `Consent` detail each time the visitor makes a choice. */
export const CONSENT_EVENT = 'gp:consent';
/** Fire it on `window` to reopen the preferences panel. */
export const CONSENT_OPEN_EVENT = 'gp:consent-open';

export type Consent = { essential: true; analytics: boolean; marketing: boolean };

/** The visitor's current choice, or null when there is none, it is unreadable, or it has expired. */
export function readConsent(now = new Date()): Consent | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    const expiresAt = new Date(saved?.savedAt ?? NaN);
    expiresAt.setMonth(expiresAt.getMonth() + MAX_AGE_MONTHS);
    // An invalid date compares false, so a record without `savedAt` counts as expired.
    if (!(expiresAt > now)) return null;
    return { essential: true, analytics: saved.analytics === true, marketing: saved.marketing === true };
  } catch {
    return null;
  }
}

export function saveConsent(consent: Consent) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...consent, savedAt: new Date().toISOString() }));
  } catch {
    // Storage is blocked: the choice still applies to this page through the event.
  }
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: consent }));
}
