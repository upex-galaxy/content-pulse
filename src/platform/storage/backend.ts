export const STORAGE_NAMESPACE = 'content-pulse:';

export interface StorageBackend {
  readonly length: number
  key: (index: number) => string | null
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

export type StorageStatus = 'available' | 'unavailable';

interface Resolved {
  backend: StorageBackend
  status: StorageStatus
}

let resolved: Resolved | null = null;
let override: Resolved | null = null;
let unavailableNoticeShown = false;

export function createMemoryBackend(): StorageBackend {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key: index => [...map.keys()][index] ?? null,
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function probe(): Resolved {
  try {
    const storage = globalThis.localStorage;
    const probeKey = `${STORAGE_NAMESPACE}__probe__`;
    storage.setItem(probeKey, '1');
    storage.removeItem(probeKey);
    return { backend: storage, status: 'available' };
  }
  catch {
    return { backend: createMemoryBackend(), status: 'unavailable' };
  }
}

export function getStorage(): Resolved {
  if (override) {
    return override;
  }
  resolved ??= probe();
  return resolved;
}

export function setStorageBackendForTests(backend: StorageBackend | null, status: StorageStatus = 'available'): void {
  override = backend ? { backend, status } : null;
  unavailableNoticeShown = false;
}

export function takeStorageUnavailableNotice(): boolean {
  if (getStorage().status !== 'unavailable' || unavailableNoticeShown) {
    return false;
  }
  unavailableNoticeShown = true;
  return true;
}

export function namespacedKeys(backend: StorageBackend): string[] {
  const keys: string[] = [];
  for (let i = 0; i < backend.length; i++) {
    const key = backend.key(i);
    if (key?.startsWith(STORAGE_NAMESPACE)) {
      keys.push(key);
    }
  }
  return keys;
}
