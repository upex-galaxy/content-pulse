import type { AlertRule, MetricId } from '@adapters/mock-data';
import type { PlatformId } from '@platform/platforms';
import type { AlertCondition, AlertDefaults } from '@platform/settings';

import { getMetric } from '@adapters/mock-data';
import { PLATFORM_LABELS } from '@platform/platforms';
import { ALERT_WINDOW_LIMITS } from '@platform/settings';

export interface RuleDraft {
  metric: MetricId
  platform: PlatformId | 'all'
  condition: AlertCondition
  threshold: string
  windowDays: string
  enabled: boolean
}

export type RuleDraftField = 'threshold' | 'windowDays';

export type RuleDraftErrors = Partial<Record<RuleDraftField, string>>;

export interface RuleValidation {
  errors: RuleDraftErrors
  rule: AlertRule | null
}

export const THRESHOLD_ERROR = 'Enter a number';
export const WINDOW_ERROR = `Use a window from ${ALERT_WINDOW_LIMITS.min} to ${ALERT_WINDOW_LIMITS.max} days`;
export const POSITIVE_ERROR = 'Threshold must be greater than 0';
export const ZERO_CHANGE_ERROR = 'Use a change other than 0';

const DEFAULT_METRIC: MetricId = 'reach';

export function newRuleDraft(defaults: AlertDefaults): RuleDraft {
  return {
    metric: DEFAULT_METRIC,
    platform: 'all',
    condition: defaults.condition,
    threshold: '',
    windowDays: String(defaults.windowDays),
    enabled: true,
  };
}

function isRatioThreshold(metric: MetricId, condition: AlertCondition): boolean {
  return condition !== 'change' && getMetric(metric).unit === 'percent';
}

function cleanNumber(value: number): string {
  return String(Number(value.toFixed(6)));
}

export function draftFromRule(rule: AlertRule): RuleDraft {
  const shown = isRatioThreshold(rule.metric, rule.condition) ? rule.threshold * 100 : rule.threshold;
  return {
    metric: rule.metric,
    platform: rule.platform,
    condition: rule.condition,
    threshold: cleanNumber(shown),
    windowDays: String(rule.windowDays),
    enabled: rule.enabled,
  };
}

function parseNumber(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '') {
    return null;
  }
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

function thresholdError(value: number | null, condition: AlertCondition): string | null {
  if (value === null) {
    return THRESHOLD_ERROR;
  }
  if (condition === 'change') {
    return value === 0 ? ZERO_CHANGE_ERROR : null;
  }
  return value > 0 ? null : POSITIVE_ERROR;
}

function parseWindow(text: string): number | null {
  const value = parseNumber(text);
  if (value === null || !Number.isInteger(value) || value < ALERT_WINDOW_LIMITS.min || value > ALERT_WINDOW_LIMITS.max) {
    return null;
  }
  return value;
}

export function validateRuleDraft(draft: RuleDraft, id: string): RuleValidation {
  const threshold = parseNumber(draft.threshold);
  const windowDays = parseWindow(draft.windowDays);
  const errors: RuleDraftErrors = {};
  const thresholdMessage = thresholdError(threshold, draft.condition);
  if (thresholdMessage) {
    errors.threshold = thresholdMessage;
  }
  if (windowDays === null) {
    errors.windowDays = WINDOW_ERROR;
  }
  if (threshold === null || windowDays === null || thresholdMessage) {
    return { errors, rule: null };
  }
  return {
    errors,
    rule: {
      id,
      metric: draft.metric,
      platform: draft.platform,
      condition: draft.condition,
      threshold: isRatioThreshold(draft.metric, draft.condition) ? threshold / 100 : threshold,
      windowDays,
      enabled: draft.enabled,
    },
  };
}

export function thresholdUnit(metric: MetricId, condition: AlertCondition): string {
  if (condition === 'change') {
    return '%';
  }
  const unit = getMetric(metric).unit;
  if (unit === 'percent') {
    return '%';
  }
  return unit === 'hours' ? 'hours' : unit === 'duration' ? 'seconds' : '';
}

function formatThreshold(rule: AlertRule): string {
  if (rule.condition === 'change') {
    return `${cleanNumber(Math.abs(rule.threshold))}%`;
  }
  const unit = getMetric(rule.metric).unit;
  if (unit === 'percent') {
    return `${cleanNumber(rule.threshold * 100)}%`;
  }
  const suffix = unit === 'hours' ? ' hours' : unit === 'duration' ? ' seconds' : '';
  return `${rule.threshold.toLocaleString('en-US')}${suffix}`;
}

export function summarizeRule(rule: AlertRule): string {
  const metric = getMetric(rule.metric).label;
  const scope = rule.platform === 'all' ? 'all platforms' : PLATFORM_LABELS[rule.platform];
  const days = `${rule.windowDays} ${rule.windowDays === 1 ? 'day' : 'days'}`;
  const amount = formatThreshold(rule);
  if (rule.condition === 'change') {
    const verb = rule.threshold < 0 ? 'falls' : 'rises';
    return `${metric} on ${scope} ${verb} ${amount} or more over ${days}`;
  }
  return `${metric} on ${scope} is ${rule.condition} ${amount} over ${days}`;
}
