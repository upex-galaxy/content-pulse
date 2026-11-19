import type { AlertRule } from '@adapters/mock-data';

import { DEFAULT_ALERT_RULES, isMetricId } from '@adapters/mock-data';
import { isPlatformId } from '@platform/platforms';
import { ALERT_CONDITIONS, ALERT_WINDOW_LIMITS } from '@platform/settings';
import { createVersionedStore } from '@platform/storage';

export const ALERT_RULES_STORE_NAME = 'alert-rules';
export const ALERT_READ_STORE_NAME = 'alert-read';
export const ALERT_RULES_VERSION = 1;
export const ALERT_READ_VERSION = 1;

function readRule(value: unknown): AlertRule | null {
  if (value === null || typeof value !== 'object') {
    return null;
  }
  const record = value as Record<string, unknown>;
  const { id, metric, platform, condition, threshold, windowDays, enabled } = record;
  const valid = typeof id === 'string' && id !== ''
    && isMetricId(metric)
    && (platform === 'all' || isPlatformId(platform))
    && typeof condition === 'string' && (ALERT_CONDITIONS as readonly string[]).includes(condition)
    && typeof threshold === 'number' && Number.isFinite(threshold)
    && typeof windowDays === 'number' && Number.isInteger(windowDays)
    && windowDays >= ALERT_WINDOW_LIMITS.min && windowDays <= ALERT_WINDOW_LIMITS.max
    && typeof enabled === 'boolean';
  return valid ? value as AlertRule : null;
}

export function validateRules(data: unknown): AlertRule[] | null {
  if (!Array.isArray(data)) {
    return null;
  }
  const rules = data.map(readRule).filter((rule): rule is AlertRule => rule !== null);
  const unique = rules.filter((rule, index) => rules.findIndex(other => other.id === rule.id) === index);
  return unique.length === 0 && data.length > 0 ? null : unique;
}

export function validateReadIds(data: unknown): string[] | null {
  if (!Array.isArray(data)) {
    return null;
  }
  return [...new Set(data.filter((entry): entry is string => typeof entry === 'string'))];
}

export const alertRulesStore = createVersionedStore<AlertRule[]>({
  name: ALERT_RULES_STORE_NAME,
  version: ALERT_RULES_VERSION,
  defaults: () => DEFAULT_ALERT_RULES.map(rule => ({ ...rule })),
  validate: validateRules,
  migrations: {
    0: data => data,
  },
});

export const alertReadStore = createVersionedStore<string[]>({
  name: ALERT_READ_STORE_NAME,
  version: ALERT_READ_VERSION,
  defaults: () => [],
  validate: validateReadIds,
  migrations: {
    0: data => data,
  },
});

export function setAlertRead(id: string, read: boolean): void {
  const current = alertReadStore.load();
  const next = read ? [...new Set([...current, id])] : current.filter(entry => entry !== id);
  alertReadStore.save(next);
}

export function markAllRead(ids: readonly string[]): void {
  alertReadStore.save([...new Set([...alertReadStore.load(), ...ids])]);
}

export function dropRuleReadIds(ruleId: string): void {
  const prefix = `${ruleId}:`;
  const current = alertReadStore.load();
  const next = current.filter(entry => !entry.startsWith(prefix));
  if (next.length !== current.length) {
    alertReadStore.save(next);
  }
}
