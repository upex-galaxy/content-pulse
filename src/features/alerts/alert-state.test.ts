import { createMemoryBackend, invalidateAllStores, setStorageBackendForTests } from '@platform/storage';

import { beforeEach, describe, expect, it } from 'bun:test';

import { ALERT_READ_STORE_NAME, ALERT_RULES_STORE_NAME, alertReadStore, alertRulesStore, dropRuleReadIds, markAllRead, setAlertRead } from './alert-state';

function seed(name: string, envelope: unknown) {
  const backend = createMemoryBackend();
  backend.setItem(`content-pulse:${name}`, JSON.stringify(envelope));
  setStorageBackendForTests(backend);
  invalidateAllStores();
  return backend;
}

describe('alert rules store', () => {
  beforeEach(() => {
    setStorageBackendForTests(createMemoryBackend());
    invalidateAllStores();
  });

  it('falls back to the default rules on a first visit', () => {
    expect(alertRulesStore.load().length).toBe(3);
  });

  it('keeps saved rules after a reload', () => {
    const rule = { id: 'mine', metric: 'reach' as const, platform: 'all' as const, condition: 'above' as const, threshold: 5, windowDays: 3, enabled: true };
    alertRulesStore.save([rule]);
    invalidateAllStores();
    expect(alertRulesStore.load()).toEqual([rule]);
  });

  it('migrates rules saved by an older build with no version', () => {
    const legacy = [{ id: 'old', metric: 'views', platform: 'tiktok', condition: 'above', threshold: 100, windowDays: 7, enabled: true }];
    const backend = createMemoryBackend();
    backend.setItem(`content-pulse:${ALERT_RULES_STORE_NAME}`, JSON.stringify(legacy));
    setStorageBackendForTests(backend);
    invalidateAllStores();
    expect(alertRulesStore.load().map(rule => rule.id)).toEqual(['old']);
  });

  it('replaces rules with the defaults when migration is impossible', () => {
    seed(ALERT_RULES_STORE_NAME, { version: 0, data: 'garbage' });
    expect(alertRulesStore.load().length).toBe(3);
  });

  it('drops rules that fail validation and keeps the rest', () => {
    seed(ALERT_RULES_STORE_NAME, {
      version: 1,
      data: [
        { id: 'ok', metric: 'reach', platform: 'all', condition: 'above', threshold: 5, windowDays: 3, enabled: true },
        { id: 'bad', metric: 'nope', platform: 'all', condition: 'above', threshold: 5, windowDays: 3, enabled: true },
      ],
    });
    expect(alertRulesStore.load().map(rule => rule.id)).toEqual(['ok']);
  });

  it('allows an empty saved list so a user can delete every rule', () => {
    alertRulesStore.save([]);
    expect(alertRulesStore.load()).toEqual([]);
  });
});

describe('alert read store', () => {
  beforeEach(() => {
    setStorageBackendForTests(createMemoryBackend());
    invalidateAllStores();
  });

  it('starts empty', () => {
    expect(alertReadStore.load()).toEqual([]);
  });

  it('marks and unmarks one alert', () => {
    setAlertRead('a:1', true);
    setAlertRead('b:1', true);
    expect(alertReadStore.load()).toEqual(['a:1', 'b:1']);
    setAlertRead('a:1', false);
    expect(alertReadStore.load()).toEqual(['b:1']);
  });

  it('does not duplicate an id', () => {
    setAlertRead('a:1', true);
    setAlertRead('a:1', true);
    expect(alertReadStore.load()).toEqual(['a:1']);
  });

  it('marks a list of ids read at once', () => {
    setAlertRead('a:1', true);
    markAllRead(['a:1', 'b:1', 'c:1']);
    expect(alertReadStore.load()).toEqual(['a:1', 'b:1', 'c:1']);
  });

  it('ignores a corrupt stored value', () => {
    seed(ALERT_READ_STORE_NAME, { version: 1, data: { nope: true } });
    expect(alertReadStore.load()).toEqual([]);
  });

  it('is named like the stored key other features read', () => {
    expect(alertReadStore.key).toBe('content-pulse:alert-read');
    expect(alertRulesStore.key).toBe('content-pulse:alert-rules');
  });
});

describe('dropRuleReadIds', () => {
  beforeEach(() => {
    setStorageBackendForTests(createMemoryBackend());
    invalidateAllStores();
  });

  it('removes only the read ids of the given rule', () => {
    alertReadStore.save(['a:2026-01-01', 'a:2026-01-02', 'b:2026-01-01', 'ab:2026-01-01']);
    dropRuleReadIds('a');
    expect(alertReadStore.load()).toEqual(['b:2026-01-01', 'ab:2026-01-01']);
  });
});
