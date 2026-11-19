import { getStorage, namespacedKeys, STORAGE_NAMESPACE } from './backend';

export type Migration = (data: unknown) => unknown;

export interface VersionedStoreOptions<T> {
  name: string
  version: number
  defaults: () => T
  validate: (data: unknown) => T | null
  migrations?: Record<number, Migration>
}

export interface VersionedStore<T> {
  readonly key: string
  load: () => T
  save: (value: T) => void
  reset: () => void
  subscribe: (listener: () => void) => () => void
}

interface Envelope {
  version: number
  data: unknown
}

const resetListeners = new Set<() => void>();

function readEnvelope(raw: string): Envelope | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  }
  catch {
    return null;
  }
  if (parsed === null || typeof parsed !== 'object') {
    return null;
  }
  const record = parsed as Record<string, unknown>;
  if (typeof record.version === 'number' && 'data' in record) {
    return { version: record.version, data: record.data };
  }
  return { version: 0, data: parsed };
}

function migrate<T>(envelope: Envelope, options: VersionedStoreOptions<T>): unknown {
  let data = envelope.data;
  for (let version = envelope.version; version < options.version; version++) {
    const step = options.migrations?.[version];
    if (!step) {
      return undefined;
    }
    data = step(data);
  }
  return data;
}

export function createVersionedStore<T>(options: VersionedStoreOptions<T>): VersionedStore<T> {
  const key = `${STORAGE_NAMESPACE}${options.name}`;
  const listeners = new Set<() => void>();
  let cache: { value: T } | null = null;

  const notify = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  const write = (value: T) => {
    try {
      getStorage().backend.setItem(key, JSON.stringify({ version: options.version, data: value }));
    }
    catch {}
  };

  const read = (): T => {
    let raw: string | null = null;
    try {
      raw = getStorage().backend.getItem(key);
    }
    catch {
      return options.defaults();
    }
    if (raw === null) {
      return options.defaults();
    }
    const envelope = readEnvelope(raw);
    if (!envelope || envelope.version > options.version) {
      return options.defaults();
    }
    if (envelope.version === options.version) {
      return options.validate(envelope.data) ?? options.defaults();
    }
    const migrated = options.validate(migrate(envelope, options));
    if (!migrated) {
      return options.defaults();
    }
    write(migrated);
    return migrated;
  };

  const invalidate = () => {
    cache = null;
    notify();
  };
  resetListeners.add(invalidate);

  return {
    key,
    load() {
      cache ??= { value: read() };
      return cache.value;
    },
    save(value) {
      write(value);
      cache = { value };
      notify();
    },
    reset() {
      try {
        getStorage().backend.removeItem(key);
      }
      catch {}
      invalidate();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function clearAllLocalData(): void {
  const { backend } = getStorage();
  try {
    for (const key of namespacedKeys(backend)) {
      backend.removeItem(key);
    }
  }
  catch {}
  for (const invalidate of resetListeners) {
    invalidate();
  }
}

export function invalidateAllStores(): void {
  for (const invalidate of resetListeners) {
    invalidate();
  }
}
