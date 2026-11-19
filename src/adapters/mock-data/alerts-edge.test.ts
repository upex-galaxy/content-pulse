import type { AlertRule, Dataset } from './index';

import { addDays } from '@platform/dates';
import { beforeAll, describe, expect, it } from 'bun:test';

import { severityOf } from './alerts';
import { DATASET_WINDOW, evaluateRule, generateDataset } from './index';

let dataset: Dataset;

beforeAll(() => {
  dataset = generateDataset();
});

function rule(overrides: Partial<AlertRule>): AlertRule {
  return { id: 'edge', metric: 'reach', platform: 'all', condition: 'change', threshold: 50, windowDays: 7, enabled: true, ...overrides };
}

describe('severityOf boundaries', () => {
  it('is low below ten percent over the threshold', () => {
    expect(severityOf(10.9, 10)).toBe('low');
  });

  it('is medium from ten percent up to and including thirty percent', () => {
    expect(severityOf(11, 10)).toBe('medium');
    expect(severityOf(13, 10)).toBe('medium');
  });

  it('is high above thirty percent', () => {
    expect(severityOf(13.1, 10)).toBe('high');
  });

  it('measures distance from a negative threshold in the same way', () => {
    expect(severityOf(-20.5, -20)).toBe('low');
    expect(severityOf(-26, -20)).toBe('medium');
    expect(severityOf(-26.1, -20)).toBe('high');
  });

  it('is high for a zero threshold instead of dividing by zero', () => {
    expect(severityOf(0.001, 0)).toBe('high');
    expect(severityOf(0, 0)).toBe('high');
  });
});

describe('evaluateRule edge cases', () => {
  it('raises no alert and prints no NaN or Infinity when the previous window is zero', () => {
    const switchOn = addDays(DATASET_WINDOW.start, 100);
    const flat: Dataset = {
      ...dataset,
      accountDaily: dataset.accountDaily.map(row => ({ ...row, reach: row.day < switchOn ? 0 : 1000 })),
    };
    const alerts = evaluateRule(rule({ condition: 'change', threshold: 50, windowDays: 7 }), flat);
    expect(alerts.filter(alert => alert.triggeredAt >= switchOn && alert.triggeredAt < addDays(switchOn, 7))).toEqual([]);
    for (const alert of alerts) {
      expect(alert.message).not.toMatch(/NaN|Infinity/);
    }
  });

  it('says "1 day" and not "1 days" for a one day window', () => {
    const alerts = evaluateRule(rule({ condition: 'above', threshold: 1, windowDays: 1 }), dataset);
    expect(alerts.length).toBeGreaterThan(0);
    expect(alerts[0].message).toContain('over 1 day,');
    expect(alerts[0].message).not.toContain('1 days');
  });

  it('waits for two full windows before a change rule can fire on the longest window', () => {
    const alerts = evaluateRule(rule({ condition: 'change', threshold: 1, windowDays: 90 }), dataset);
    const earliest = addDays(DATASET_WINDOW.start, 90 * 2 - 1);
    expect(alerts.every(alert => alert.triggeredAt >= earliest)).toBe(true);
  });

  it('waits for one full window before an above rule can fire', () => {
    const alerts = evaluateRule(rule({ condition: 'above', threshold: 1, windowDays: 30 }), dataset);
    const earliest = addDays(DATASET_WINDOW.start, 29);
    expect(alerts.length).toBeGreaterThan(0);
    expect(alerts.every(alert => alert.triggeredAt >= earliest)).toBe(true);
  });

  it('fires a falling change rule only at or below the negative threshold', () => {
    const alerts = evaluateRule(rule({ condition: 'change', threshold: -20, windowDays: 7 }), dataset);
    expect(alerts.length).toBeGreaterThan(0);
    for (const alert of alerts) {
      expect(alert.message).toContain('fell');
    }
  });

  it('fires once when the condition turns true and not again until it has turned false', () => {
    const alerts = evaluateRule(rule({ condition: 'above', threshold: 1, windowDays: 1 }), dataset);
    expect(alerts.length).toBe(1);
  });

  it('keeps two rules on the same metric apart by id', () => {
    const first = evaluateRule(rule({ id: 'one', condition: 'change', threshold: 30 }), dataset);
    const second = evaluateRule(rule({ id: 'two', condition: 'change', threshold: 30 }), dataset);
    expect(first.map(alert => alert.id)).not.toEqual(second.map(alert => alert.id));
    expect(first.map(alert => alert.triggeredAt)).toEqual(second.map(alert => alert.triggeredAt));
  });

  it('scopes a platform rule to that platform only', () => {
    const alerts = evaluateRule(rule({ platform: 'tiktok', metric: 'views', condition: 'change', threshold: 80 }), dataset);
    for (const alert of alerts) {
      expect(alert.message).toContain('TikTok');
      if (alert.postId) {
        expect(dataset.posts.find(post => post.id === alert.postId)?.platform).toBe('tiktok');
      }
    }
  });
});
