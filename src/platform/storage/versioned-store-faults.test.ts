import type { StorageBackend } from './backend';

import { afterEach, describe, expect, it } from 'bun:test';

import { createMemoryBackend, setStorageBackendForTests } from './backend';
import { clearAllLocalData, createVersionedStore, invalidateAllStores } from './versioned-store';

interface Faults {
  getItem?: boolean
  setItem?: boolean
  removeItem?: boolean
}

function faultyBackend(faults: Faults): StorageBackend {
  const inner = createMemoryBackend();
  return {
    get length() {
      return inner.length;
    },
    key: index => inner.key(index),
    getItem: (key) => {
      if (faults.getItem) {
        throw new DOMException('denied', 'SecurityError');
      }
      return inner.getItem(key);
    },
    setItem: (key, value) => {
      if (faults.setItem) {
        throw new DOMException('full', 'QuotaExceededError');
      }
      inner.setItem(key, value);
    },
    removeItem: (key) => {
      if (faults.removeItem) {
        throw new DOMException('denied', 'SecurityError');
      }
      inner.removeItem(key);
    },
  };
}

function numberStore(name: string) {
  return createVersionedStore<number>({
    name,
    version: 1,
    defaults: () => 7,
    validate: data => (typeof data === 'number' ? data : null),
  });
}

afterEach(() => {
  setStorageBackendForTests(null);
  invalidateAllStores();
});

describe('a storage backend that throws', () => {
  it('keeps a saved value for the session when the write hits the quota', () => {
    setStorageBackendForTests(faultyBackend({ setItem: true }));
    const store = numberStore('fault-quota');
    expect(() => store.save(42)).not.toThrow();
    expect(store.load()).toBe(42);
  });

  it('notifies subscribers even when the write fails', () => {
    setStorageBackendForTests(faultyBackend({ setItem: true }));
    const store = numberStore('fault-notify');
    let calls = 0;
    store.subscribe(() => {
      calls++;
    });
    store.save(1);
    expect(calls).toBe(1);
  });

  it('loads the defaults when reading throws', () => {
    setStorageBackendForTests(faultyBackend({ getItem: true }));
    expect(numberStore('fault-read').load()).toBe(7);
  });

  it('resets without throwing and notifies subscribers when removal throws', () => {
    setStorageBackendForTests(faultyBackend({ removeItem: true }));
    const store = numberStore('fault-reset');
    let calls = 0;
    store.subscribe(() => {
      calls++;
    });
    expect(() => store.reset()).not.toThrow();
    expect(calls).toBe(1);
  });

  it('clears all local data without throwing when removal throws', () => {
    setStorageBackendForTests(faultyBackend({ removeItem: true }));
    expect(() => clearAllLocalData()).not.toThrow();
  });
});

describe('a stored value of an unexpected shape', () => {
  const hostile: Record<string, string> = {
    'an empty string': '',
    'a bare number': '5',
    'a bare string': '"text"',
    'null': 'null',
    'true': 'true',
    'an array': '[1,2]',
    'a truncated object': '{"version":1,"data":',
    'a string version': '{"version":"1","data":5}',
    'a fractional version': '{"version":0.5,"data":5}',
    'a negative version': '{"version":-1,"data":5}',
    'an infinite version': '{"version":1e999,"data":5}',
    'a missing data key': '{"version":1}',
    'a wrong data type': '{"version":1,"data":"seven"}',
    'a null data': '{"version":1,"data":null}',
    'a nested envelope': '{"version":1,"data":{"version":1,"data":5}}',
  };

  for (const [label, raw] of Object.entries(hostile)) {
    it(`loads the defaults for ${label}`, () => {
      const backend = createMemoryBackend();
      backend.setItem('content-pulse:hostile', raw);
      setStorageBackendForTests(backend);
      invalidateAllStores();
      const store = numberStore('hostile');
      expect(() => store.load()).not.toThrow();
      expect(store.load()).toBe(7);
    });
  }
});
