import type { StorageBackend } from './backend';

import { afterEach, beforeEach, describe, expect, it } from 'bun:test';

import { createMemoryBackend, setStorageBackendForTests, takeStorageUnavailableNotice } from './backend';
import { clearAllLocalData, createVersionedStore } from './versioned-store';

interface Counter {
  count: number
  label: string
}

let backend: StorageBackend;

function counterStore(name: string) {
  return createVersionedStore<Counter>({
    name,
    version: 2,
    defaults: () => ({ count: 0, label: 'none' }),
    validate: (data) => {
      const record = data as Partial<Counter> | null;
      return record && typeof record.count === 'number' && typeof record.label === 'string' ? { count: record.count, label: record.label } : null;
    },
    migrations: {
      1: data => ({ ...(data as object), label: 'migrated' }),
    },
  });
}

beforeEach(() => {
  backend = createMemoryBackend();
  setStorageBackendForTests(backend);
});

afterEach(() => {
  setStorageBackendForTests(null);
});

describe('createVersionedStore', () => {
  it('saves under the namespace with a schema version', () => {
    const store = counterStore('counter-a');
    store.save({ count: 3, label: 'x' });
    expect(store.key).toBe('content-pulse:counter-a');
    expect(JSON.parse(backend.getItem('content-pulse:counter-a') ?? '')).toEqual({ version: 2, data: { count: 3, label: 'x' } });
  });

  it('migrates an older version and saves it back', () => {
    backend.setItem('content-pulse:counter-b', JSON.stringify({ version: 1, data: { count: 5 } }));
    const store = counterStore('counter-b');
    expect(store.load()).toEqual({ count: 5, label: 'migrated' });
    expect(JSON.parse(backend.getItem('content-pulse:counter-b') ?? '').version).toBe(2);
  });

  it('falls back to defaults on corrupt JSON', () => {
    backend.setItem('content-pulse:counter-c', '{not json');
    expect(counterStore('counter-c').load()).toEqual({ count: 0, label: 'none' });
  });

  it('falls back to defaults on an unknown newer version', () => {
    backend.setItem('content-pulse:counter-d', JSON.stringify({ version: 9, data: { count: 1, label: 'y' } }));
    expect(counterStore('counter-d').load()).toEqual({ count: 0, label: 'none' });
  });

  it('falls back to defaults when no migration path exists', () => {
    backend.setItem('content-pulse:counter-e', JSON.stringify({ count: 1, label: 'legacy' }));
    expect(counterStore('counter-e').load()).toEqual({ count: 0, label: 'none' });
  });

  it('notifies subscribers on save', () => {
    const store = counterStore('counter-f');
    let calls = 0;
    const unsubscribe = store.subscribe(() => {
      calls++;
    });
    store.save({ count: 1, label: 'a' });
    unsubscribe();
    store.save({ count: 2, label: 'b' });
    expect(calls).toBe(1);
  });
});

describe('clearAllLocalData', () => {
  it('removes only the app namespace', () => {
    backend.setItem('content-pulse:settings', '{}');
    backend.setItem('content-pulse:alert-rules', '[]');
    backend.setItem('other-app:x', 'keep');
    clearAllLocalData();
    expect(backend.getItem('content-pulse:settings')).toBeNull();
    expect(backend.getItem('content-pulse:alert-rules')).toBeNull();
    expect(backend.getItem('other-app:x')).toBe('keep');
  });

  it('makes a store reload its defaults', () => {
    const store = counterStore('counter-g');
    store.save({ count: 7, label: 'z' });
    clearAllLocalData();
    expect(store.load()).toEqual({ count: 0, label: 'none' });
  });
});

describe('storage unavailable', () => {
  it('runs on memory and gives the notice once', () => {
    setStorageBackendForTests(createMemoryBackend(), 'unavailable');
    const store = counterStore('counter-h');
    store.save({ count: 1, label: 'mem' });
    expect(store.load()).toEqual({ count: 1, label: 'mem' });
    expect(takeStorageUnavailableNotice()).toBe(true);
    expect(takeStorageUnavailableNotice()).toBe(false);
  });

  it('gives no notice when storage works', () => {
    expect(takeStorageUnavailableNotice()).toBe(false);
  });
});
