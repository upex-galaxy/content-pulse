import { afterEach, beforeEach, describe, expect, it } from 'bun:test';

import { createMemoryBackend, invalidateAllStores, setStorageBackendForTests } from '../storage';
import { defaultSettings, settingsStore, validateSettings } from './settings';

let backend = createMemoryBackend();

beforeEach(() => {
  backend = createMemoryBackend();
  setStorageBackendForTests(backend);
  invalidateAllStores();
});

afterEach(() => {
  setStorageBackendForTests(null);
  invalidateAllStores();
});

describe('settings', () => {
  it('loads the defaults when nothing is stored', () => {
    expect(settingsStore.load()).toEqual(defaultSettings());
  });

  it('migrates an unversioned stored object and saves it back with a version', () => {
    backend.setItem('content-pulse:settings', JSON.stringify({ theme: 'dark', numberFormat: 'de-DE' }));
    const loaded = settingsStore.load();
    expect(loaded.theme).toBe('dark');
    expect(loaded.numberFormat).toBe('de-DE');
    expect(loaded.defaultRange).toBe('30d');
    expect(JSON.parse(backend.getItem('content-pulse:settings') ?? '').version).toBe(1);
  });

  it('falls back to defaults on invalid JSON', () => {
    backend.setItem('content-pulse:settings', 'oops');
    expect(settingsStore.load()).toEqual(defaultSettings());
  });

  it('replaces invalid fields by their defaults and keeps one platform at least', () => {
    const settings = validateSettings({ theme: 'neon', enabledPlatforms: ['myspace'], alertDefaults: { windowDays: 500, condition: 'below' } });
    expect(settings?.theme).toBe('system');
    expect(settings?.enabledPlatforms).toEqual(defaultSettings().enabledPlatforms);
    expect(settings?.alertDefaults).toEqual({ windowDays: 7, condition: 'below' });
  });

  it('orders enabled platforms canonically', () => {
    expect(validateSettings({ enabledPlatforms: ['tiktok', 'youtube'] })?.enabledPlatforms).toEqual(['youtube', 'tiktok']);
  });
});
