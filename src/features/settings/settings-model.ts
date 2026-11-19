import type { PlatformId } from '@platform/platforms';
import type { Settings } from '@platform/settings';

import { sortPlatforms } from '@platform/platforms';
import { ALERT_WINDOW_LIMITS, SETTINGS_VERSION } from '@platform/settings';

export const SETTINGS_EXPORT_FILE = 'content-pulse-settings.json';

export interface SettingsExport {
  version: number
  settings: Settings
}

export function buildExport(settings: Settings): SettingsExport {
  return { version: SETTINGS_VERSION, settings };
}

export function serializeExport(settings: Settings): string {
  return JSON.stringify(buildExport(settings), null, 2);
}

export interface PlatformToggle {
  enabled: PlatformId[]
  blocked: boolean
}

export function togglePlatform(enabled: readonly PlatformId[], platform: PlatformId): PlatformToggle {
  if (!enabled.includes(platform)) {
    return { enabled: sortPlatforms([...enabled, platform]), blocked: false };
  }
  if (enabled.length === 1) {
    return { enabled: [...enabled], blocked: true };
  }
  return { enabled: enabled.filter(id => id !== platform), blocked: false };
}

export function parseWindowDays(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const days = Number(raw);
  return days >= ALERT_WINDOW_LIMITS.min && days <= ALERT_WINDOW_LIMITS.max ? days : null;
}
