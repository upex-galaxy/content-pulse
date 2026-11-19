'use client';

import type { Alert } from '@adapters/mock-data';

import { formatDate } from '@platform/format';
import { EmptyState, SeverityBadge, useFormatOptions } from '@platform/kit';
import { Badge } from '@platform/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@platform/ui/card';
import Link from 'next/link';

export function LatestAlerts({ alerts }: { alerts: readonly Alert[] }) {
  const format = useFormatOptions();
  return (
    <Card data-testid="overview-latest-alerts" className="min-w-0 lg:col-span-12">
      <CardHeader>
        <CardTitle>Latest alerts</CardTitle>
        <Link href="/alerts" className="text-body-sm text-primary hover:underline">All alerts</Link>
      </CardHeader>
      <CardContent>
        {alerts.length === 0
          ? <EmptyState title="No alerts in this range" description="Alerts fire when a rule threshold is crossed for the selected platforms." />
          : (
              <ul className="flex flex-col divide-y divide-border">
                {alerts.map(alert => (
                  <li key={alert.id} data-testid={`overview-alert-${alert.id}`} data-read={alert.read} className="py-2">
                    <Link href="/alerts" className="flex flex-wrap items-center gap-3 hover:underline">
                      <SeverityBadge severity={alert.severity} />
                      {!alert.read && <Badge variant="info">Unread</Badge>}
                      <span className="min-w-0 flex-1 text-body-sm">{alert.message}</span>
                      <span className="whitespace-nowrap text-caption text-muted-foreground">{formatDate(alert.triggeredAt, { locale: format.locale })}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
      </CardContent>
    </Card>
  );
}
