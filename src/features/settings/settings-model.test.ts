import { defaultSettings, SETTINGS_VERSION } from '@platform/settings';

import { describe, expect, it } from 'bun:test';

import { buildExport, parseWindowDays, serializeExport, SETTINGS_EXPORT_FILE, togglePlatform } from './settings-model';

describe('settings export', () => {
  it('names the file content-pulse-settings.json', () => {
    expect(SETTINGS_EXPORT_FILE).toBe('content-pulse-settings.json');
  });

  it('carries the schema version and every setting', () => {
    const settings = { ...defaultSettings(), theme: 'dark' as const, numberFormat: 'de-DE' as const };
    const payload = buildExport(settings);
    expect(payload.version).toBe(SETTINGS_VERSION);
    expect(payload.settings).toEqual(settings);
    expect(Object.keys(payload.settings).sort()).toEqual(Object.keys(defaultSettings()).sort());
  });

  it('serializes to indented JSON that parses back', () => {
    const settings = defaultSettings();
    const text = serializeExport(settings);
    expect(text).toContain('\n  ');
    expect(JSON.parse(text)).toEqual(buildExport(settings));
  });
});

describe('togglePlatform', () => {
  it('disables a platform and keeps the canonical order', () => {
    const result = togglePlatform(['youtube', 'facebook', 'tiktok'], 'facebook');
    expect(result).toEqual({ enabled: ['youtube', 'tiktok'], blocked: false });
  });

  it('enables a platform in canonical order', () => {
    const result = togglePlatform(['youtube', 'tiktok'], 'instagram');
    expect(result).toEqual({ enabled: ['youtube', 'instagram', 'tiktok'], blocked: false });
  });

  it('refuses to disable the last enabled platform', () => {
    const result = togglePlatform(['youtube'], 'youtube');
    expect(result).toEqual({ enabled: ['youtube'], blocked: true });
  });
});

describe('parseWindowDays', () => {
  it('accepts whole days from 1 to 90', () => {
    expect(parseWindowDays('1')).toBe(1);
    expect(parseWindowDays('7')).toBe(7);
    expect(parseWindowDays('90')).toBe(90);
  });

  it('rejects empty, fractional, out of range and non numeric input', () => {
    for (const raw of ['', '0', '91', '-3', '2.5', 'abc', '1e1']) {
      expect(parseWindowDays(raw)).toBeNull();
    }
  });
});
