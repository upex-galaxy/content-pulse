'use client';

import type { AlertRule } from '@adapters/mock-data';

import type { FeedItem } from './feed-model';

import { DEFAULT_ALERT_RULES, evaluateAlerts } from '@adapters/mock-data';
import { useStoreValue } from '@platform/storage';
import { useMemo } from 'react';

import { alertReadStore, alertRulesStore } from './alert-state';
import { buildFeed } from './feed-model';

const SERVER_RULES = DEFAULT_ALERT_RULES as AlertRule[];
const SERVER_READ: string[] = [];

export function composeAlertFeed(rules: readonly AlertRule[], readIds: readonly string[]): FeedItem[] {
  return buildFeed({ rules, alerts: evaluateAlerts(rules), readIds });
}

export function useAlertFeed(): { rules: AlertRule[], feed: FeedItem[] } {
  const rules = useStoreValue(alertRulesStore, SERVER_RULES);
  const readIds = useStoreValue(alertReadStore, SERVER_READ);
  const feed = useMemo(() => composeAlertFeed(rules, readIds), [rules, readIds]);
  return { rules, feed };
}
