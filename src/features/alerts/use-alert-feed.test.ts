import { DEFAULT_ALERT_RULES } from '@adapters/mock-data';

import { describe, expect, it } from 'bun:test';

import { composeAlertFeed } from './use-alert-feed';

describe('composeAlertFeed', () => {
  const all = composeAlertFeed(DEFAULT_ALERT_RULES.map(rule => ({ ...rule })), []);

  it('marks only the stored read ids as read', () => {
    const target = all[0].id;
    const feed = composeAlertFeed(DEFAULT_ALERT_RULES.map(rule => ({ ...rule })), [target]);
    expect(feed.find(item => item.id === target)?.read).toBe(true);
    expect(feed.filter(item => item.read).length).toBe(1);
  });

  it('drops alerts of a disabled rule', () => {
    const ruleId = all[0].ruleId;
    const rules = DEFAULT_ALERT_RULES.map(rule => ({ ...rule, enabled: rule.id === ruleId ? false : rule.enabled }));
    expect(composeAlertFeed(rules, []).some(item => item.ruleId === ruleId)).toBe(false);
  });

  it('includes alerts of a user rule', () => {
    const rule = { id: 'mine', metric: 'reach' as const, platform: 'all' as const, condition: 'above' as const, threshold: 0, windowDays: 1, enabled: true };
    expect(composeAlertFeed([rule], []).some(item => item.ruleId === 'mine')).toBe(true);
  });
});
