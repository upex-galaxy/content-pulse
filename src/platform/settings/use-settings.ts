'use client';

import type { Settings } from './settings';

import { useStoreValue } from '../storage';
import { defaultSettings, settingsStore } from './settings';

const SERVER_SETTINGS = defaultSettings();

export function useSettings(): Settings {
  return useStoreValue(settingsStore, SERVER_SETTINGS);
}
