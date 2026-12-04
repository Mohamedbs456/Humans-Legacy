import type { ConsentState, SavedUserPreferences } from '../types/museum';

export const CONSENT_STORAGE_KEY = 'museum2046_consent_v1';
export const PREFS_STORAGE_KEY = 'museum2046_prefs_v1';
export const CONSENT_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

function getSafeStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadConsent(storage?: StorageLike): ConsentState | null {
  const store = getSafeStorage(storage);
  if (!store) return null;

  try {
    const raw = store.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (
      parsed.version !== CONSENT_VERSION ||
      typeof parsed.preferences !== 'boolean' ||
      typeof parsed.timestamp !== 'string'
    ) {
      return null;
    }
    return {
      necessary: true,
      preferences: parsed.preferences,
      analytics: false,
      timestamp: parsed.timestamp,
      version: CONSENT_VERSION,
    };
  } catch {
    return null;
  }
}

/**
 * Persists the user's GDPR consent decision.
 * Enforces strict Reject All behavior: if `preferences` is false,
 * any previously stored optional preference key is immediately deleted.
 */
export function saveConsent(
  preferencesAllowed: boolean,
  storage?: StorageLike,
): ConsentState {
  const next: ConsentState = {
    necessary: true,
    preferences: preferencesAllowed,
    analytics: false,
    timestamp: new Date().toISOString(),
    version: CONSENT_VERSION,
  };

  const store = getSafeStorage(storage);
  if (store) {
    try {
      store.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
      if (!preferencesAllowed) {
        store.removeItem(PREFS_STORAGE_KEY);
      }
    } catch {
      // Ignore quota / privacy-mode write errors gracefully
    }
  }

  return next;
}

export function loadUserPreferences(
  consent: ConsentState | null,
  storage?: StorageLike,
): Partial<SavedUserPreferences> | null {
  if (!consent?.preferences) return null;
  const store = getSafeStorage(storage);
  if (!store) return null;

  try {
    const raw = store.getItem(PREFS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<SavedUserPreferences>;
  } catch {
    return null;
  }
}

/**
 * Consent-gated optional preference write.
 * Returns true if persisted, false if blocked by missing/rejected consent.
 */
export function saveUserPreferences(
  prefs: SavedUserPreferences,
  consent: ConsentState | null,
  storage?: StorageLike,
): boolean {
  const store = getSafeStorage(storage);
  if (!store) return false;

  if (!consent?.preferences) {
    try {
      store.removeItem(PREFS_STORAGE_KEY);
    } catch {
      // ignore
    }
    return false;
  }

  try {
    store.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

export interface InspectedStorageEntry {
  key: string;
  value: string;
  category: 'strictly-necessary' | 'optional-preferences';
}

export function inspectMuseumStorage(
  storage?: StorageLike,
): InspectedStorageEntry[] {
  const store = getSafeStorage(storage);
  if (!store) return [];

  const entries: InspectedStorageEntry[] = [];
  const consentRaw = store.getItem(CONSENT_STORAGE_KEY);
  if (consentRaw !== null) {
    entries.push({
      key: CONSENT_STORAGE_KEY,
      value: consentRaw,
      category: 'strictly-necessary',
    });
  }

  const prefsRaw = store.getItem(PREFS_STORAGE_KEY);
  if (prefsRaw !== null) {
    entries.push({
      key: PREFS_STORAGE_KEY,
      value: prefsRaw,
      category: 'optional-preferences',
    });
  }

  return entries;
}

export function clearAllMuseumStorage(storage?: StorageLike): void {
  const store = getSafeStorage(storage);
  if (!store) return;

  try {
    store.removeItem(CONSENT_STORAGE_KEY);
    store.removeItem(PREFS_STORAGE_KEY);
  } catch {
    // ignore
  }
}
