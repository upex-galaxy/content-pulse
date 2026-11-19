import type { AlertRule } from '@adapters/mock-data';

import { describe, expect, it } from 'bun:test';

import { buildFeed, filterFeed, unreadCount } from './feed-model';

const rules: AlertRule[] = [
  { id: 'r1', metric: 'reach', platform: 'all', condition: 'change', threshold: -20, windowDays: 7, enabled: true },
  { id: 'r2', metric: 'views', platform: 'tiktok', condition: 'change', threshold: 80, windowDays: 7, enabled: true },
];

function alertsFor({ ruleId, severity, days }: { ruleId: string, severity: 'low' | 'medium' | 'high', days: string[] }) {
  return days.map(day => ({ id: `${ruleId}:${day}`, ruleId, triggeredAt: day, severity, message: 'm', postId: null, read: false }));
}

describe('buildFeed', () => {
  it('attaches the platform of the rule and the read state', () => {
    const feed = buildFeed({ rules, readIds: ['r1:2026-03-02'], alerts: [...alertsFor({ ruleId: 'r1', severity: 'high', days: ['2026-03-02'] }), ...alertsFor({ ruleId: 'r2', severity: 'low', days: ['2026-03-01'] })] });
    expect(feed.map(item => [item.id, item.platform, item.read])).toEqual([
      ['r1:2026-03-02', 'all', true],
      ['r2:2026-03-01', 'tiktok', false],
    ]);
  });

  it('keeps newest first', () => {
    const feed = buildFeed({ rules, readIds: [], alerts: [...alertsFor({ ruleId: 'r1', severity: 'high', days: ['2026-03-01', '2026-03-05'] }), ...alertsFor({ ruleId: 'r2', severity: 'low', days: ['2026-03-03'] })] });
    expect(feed.map(item => item.triggeredAt)).toEqual(['2026-03-05', '2026-03-03', '2026-03-01']);
  });

  it('drops alerts whose rule no longer exists', () => {
    const feed = buildFeed({ rules: [rules[0]], readIds: [], alerts: [...alertsFor({ ruleId: 'r1', severity: 'high', days: ['2026-03-01'] }), ...alertsFor({ ruleId: 'r2', severity: 'low', days: ['2026-03-03'] })] });
    expect(feed.map(item => item.ruleId)).toEqual(['r1']);
  });
});

describe('filterFeed and unreadCount', () => {
  const feed = buildFeed({
    rules,
    readIds: ['r1:2026-03-01'],
    alerts: [...alertsFor({ ruleId: 'r1', severity: 'high', days: ['2026-03-01', '2026-03-02'] }), ...alertsFor({ ruleId: 'r2', severity: 'low', days: ['2026-03-03'] }), ...alertsFor({ ruleId: 'r2', severity: 'high', days: ['2026-03-04'] })],
  });

  it('counts the unread alerts', () => {
    expect(unreadCount(feed)).toBe(3);
  });

  it('filters unread and high severity together', () => {
    const result = filterFeed(feed, { read: 'unread', severity: 'high' });
    expect(result.map(item => item.id)).toEqual(['r2:2026-03-04', 'r1:2026-03-02']);
  });

  it('filters read only', () => {
    expect(filterFeed(feed, { read: 'read', severity: 'all' }).map(item => item.id)).toEqual(['r1:2026-03-01']);
  });

  it('returns everything for all and all', () => {
    expect(filterFeed(feed, { read: 'all', severity: 'all' }).length).toBe(4);
  });
});
