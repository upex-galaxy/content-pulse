import type { Alert, AlertRule, AlertSeverity } from '@adapters/mock-data';
import type { PlatformId } from '@platform/platforms';

export type ReadFilter = 'all' | 'unread' | 'read';

export type SeverityFilter = AlertSeverity | 'all';

export interface FeedFilter {
  read: ReadFilter
  severity: SeverityFilter
}

export interface FeedItem extends Alert {
  platform: PlatformId | 'all'
}

export const READ_FILTERS: readonly { id: ReadFilter, label: string }[] = [
  { id: 'all', label: 'All alerts' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
];

export const SEVERITY_FILTERS: readonly { id: SeverityFilter, label: string }[] = [
  { id: 'all', label: 'Any severity' },
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Medium' },
  { id: 'low', label: 'Low' },
];

export function isReadFilter(value: string): value is ReadFilter {
  return READ_FILTERS.some(filter => filter.id === value);
}

export function isSeverityFilter(value: string): value is SeverityFilter {
  return SEVERITY_FILTERS.some(filter => filter.id === value);
}

export function buildFeed(input: { rules: readonly AlertRule[], alerts: readonly Alert[], readIds: readonly string[] }): FeedItem[] {
  const platforms = new Map(input.rules.map(rule => [rule.id, rule.platform]));
  const read = new Set(input.readIds);
  const items: FeedItem[] = [];
  for (const alert of input.alerts) {
    const platform = platforms.get(alert.ruleId);
    if (platform) {
      items.push({ ...alert, platform, read: read.has(alert.id) });
    }
  }
  return items.sort((a, b) => b.triggeredAt.localeCompare(a.triggeredAt) || a.id.localeCompare(b.id));
}

export function unreadCount(feed: readonly FeedItem[]): number {
  return feed.filter(item => !item.read).length;
}

export function filterFeed(feed: readonly FeedItem[], filter: FeedFilter): FeedItem[] {
  return feed.filter((item) => {
    if (filter.read === 'unread' && item.read) {
      return false;
    }
    if (filter.read === 'read' && !item.read) {
      return false;
    }
    return filter.severity === 'all' || item.severity === filter.severity;
  });
}
