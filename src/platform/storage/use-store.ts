'use client';

import type { VersionedStore } from './versioned-store';

import { useSyncExternalStore } from 'react';

export function useStoreValue<T>(store: VersionedStore<T>, serverValue: T): T {
  return useSyncExternalStore(store.subscribe, store.load, () => serverValue);
}
