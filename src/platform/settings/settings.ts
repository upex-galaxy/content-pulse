import type { WeekStart } from '../dates';
import type { NumberLocale } from '../format';
import type { PlatformId } from '../platforms';

import { isPlatformId, PLATFORM_IDS, sortPlatforms } from '../platforms';
import { createVersionedStore } from '../storage';

export type ThemeSetting = 'light' | 'dark' | 'system';

export const RANGE_PRESETS = ['7d', '30d', '90d', '365d'] as const;

export type RangePreset = typeof RANGE_PRESETS[number];

export type AlertCondition = 'above' | 'below' | 'change';

export interface AlertDefaults {
  windowDays: number
  condition: AlertCondition
}

export interface Settings {
  theme: ThemeSetting
  defaultRange: RangePreset
  enabledPlatforms: PlatformId[]
  numberFormat: NumberLocale
  weekStart: WeekStart
  compactNumbers: boolean
  alertDefaults: AlertDefaults
}

export const SETTINGS_VERSION = 1;

export const SETTINGS_STORE_NAME = 'settings';

export const THEME_SETTINGS = ['light', 'dark', 'system'] as const;

export const NUMBER_LOCALES = ['en-US', 'de-DE', 'fr-FR'] as const;

export const ALERT_CONDITIONS = ['above', 'below', 'change'] as const;

export const ALERT_WINDOW_LIMITS = { min: 1, max: 90 } as const;

export function defaultSettings(): Settings {
  return {
    theme: 'system',
    defaultRange: '30d',
    enabledPlatforms: [...PLATFORM_IDS],
    numberFormat: 'en-US',
    weekStart: 'monday',
    compactNumbers: true,
    alertDefaults: { windowDays: 7, condition: 'change' },
  };
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? value as T : fallback;
}

function readPlatforms(value: unknown, fallback: PlatformId[]): PlatformId[] {
  if (!Array.isArray(value)) {
    return fallback;
  }
  const ids = sortPlatforms(value.filter(isPlatformId));
  return ids.length > 0 ? ids : fallback;
}

function readAlertDefaults(value: unknown, fallback: AlertDefaults): AlertDefaults {
  if (value === null || typeof value !== 'object') {
    return fallback;
  }
  const record = value as Record<string, unknown>;
  const days = record.windowDays;
  const windowDays = typeof days === 'number' && Number.isInteger(days) && days >= ALERT_WINDOW_LIMITS.min && days <= ALERT_WINDOW_LIMITS.max
    ? days
    : fallback.windowDays;
  return { windowDays, condition: oneOf(record.condition, ALERT_CONDITIONS, fallback.condition) };
}

export function validateSettings(data: unknown): Settings | null {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return null;
  }
  const record = data as Record<string, unknown>;
  const defaults = defaultSettings();
  return {
    theme: oneOf(record.theme, THEME_SETTINGS, defaults.theme),
    defaultRange: oneOf(record.defaultRange, RANGE_PRESETS, defaults.defaultRange),
    enabledPlatforms: readPlatforms(record.enabledPlatforms, defaults.enabledPlatforms),
    numberFormat: oneOf(record.numberFormat, NUMBER_LOCALES, defaults.numberFormat),
    weekStart: oneOf(record.weekStart, ['monday', 'sunday'] as const, defaults.weekStart),
    compactNumbers: typeof record.compactNumbers === 'boolean' ? record.compactNumbers : defaults.compactNumbers,
    alertDefaults: readAlertDefaults(record.alertDefaults, defaults.alertDefaults),
  };
}

export const settingsStore = createVersionedStore<Settings>({
  name: SETTINGS_STORE_NAME,
  version: SETTINGS_VERSION,
  defaults: defaultSettings,
  validate: validateSettings,
  migrations: {
    0: data => data,
  },
});

export function updateSettings(patch: Partial<Settings>): Settings {
  const next = { ...settingsStore.load(), ...patch };
  settingsStore.save(next);
  return next;
}
