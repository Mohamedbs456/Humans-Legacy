import { describe, expect, it } from 'vitest';
import {
  CONSENT_STORAGE_KEY,
  MASCOT_UI_STORAGE_KEY,
  PREFS_STORAGE_KEY,
  clearAllMuseumStorage,
  inspectMuseumStorage,
  loadConsent,
  loadMascotUIState,
  loadUserPreferences,
  saveConsent,
  saveMascotUIState,
  saveUserPreferences,
  type StorageLike,
} from './storage';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    getItem(key: string) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

const SAMPLE_PREFS = {
  highContrast: true,
  reducedMotion: false,
  lowPowerMode: false,
  mascotMinimized: true,
  viewMode: '3d' as const,
};

describe('Conforme by design — GDPR Consent & Storage Enforcement', () => {
  it('blocks optional preference writes when consent is unset', () => {
    const store = createMemoryStorage();
    const saved = saveUserPreferences(SAMPLE_PREFS, null, store);

    expect(saved).toBe(false);
    expect(store.getItem(PREFS_STORAGE_KEY)).toBeNull();
    expect(inspectMuseumStorage(store)).toHaveLength(0);
  });

  it('blocks optional preference writes when Reject All is active', () => {
    const store = createMemoryStorage();
    const rejected = saveConsent(false, store);

    expect(rejected.preferences).toBe(false);
    expect(rejected.analytics).toBe(false);

    const saved = saveUserPreferences(SAMPLE_PREFS, rejected, store);
    expect(saved).toBe(false);
    expect(store.getItem(PREFS_STORAGE_KEY)).toBeNull();
    expect(loadUserPreferences(rejected, store)).toBeNull();
  });

  it('immediately deletes pre-existing preference keys when switching to Reject All', () => {
    const store = createMemoryStorage();

    // First accept and persist optional preferences
    const accepted = saveConsent(true, store);
    expect(saveUserPreferences(SAMPLE_PREFS, accepted, store)).toBe(true);
    expect(store.getItem(PREFS_STORAGE_KEY)).not.toBeNull();
    expect(loadUserPreferences(accepted, store)).toEqual(SAMPLE_PREFS);

    // Then withdraw consent via Reject All
    const rejected = saveConsent(false, store);
    expect(rejected.preferences).toBe(false);
    expect(store.getItem(PREFS_STORAGE_KEY)).toBeNull();
    expect(store.getItem(CONSENT_STORAGE_KEY)).not.toBeNull();

    const inspected = inspectMuseumStorage(store);
    expect(inspected.map((e) => e.key)).toEqual([CONSENT_STORAGE_KEY]);
  });

  it('wipes all museum keys cleanly on Clear All Local Data', () => {
    const store = createMemoryStorage();
    const accepted = saveConsent(true, store);
    saveUserPreferences(SAMPLE_PREFS, accepted, store);
    expect(inspectMuseumStorage(store)).toHaveLength(2);

    clearAllMuseumStorage(store);
    expect(inspectMuseumStorage(store)).toHaveLength(0);
    expect(loadConsent(store)).toBeNull();
  });

  it('persists strictly-necessary mascot UI state across Reject All and wipes it on Clear All', () => {
    const store = createMemoryStorage();
    saveConsent(false, store);
    saveMascotUIState({ minimized: true, intrusion: 'muted' }, store);

    expect(loadMascotUIState(store)).toEqual({
      minimized: true,
      intrusion: 'muted',
    });

    const entries = inspectMuseumStorage(store);
    expect(entries.map((e) => e.key)).toEqual([
      CONSENT_STORAGE_KEY,
      MASCOT_UI_STORAGE_KEY,
    ]);
    expect(entries[1]?.category).toBe('strictly-necessary');

    clearAllMuseumStorage(store);
    expect(loadMascotUIState(store)).toBeNull();
    expect(inspectMuseumStorage(store)).toHaveLength(0);
  });
});
