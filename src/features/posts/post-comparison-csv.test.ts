import type { DetailMetric } from './post-detail-model';
import { toCsv } from '@platform/csv';

import { describe, expect, it } from 'bun:test';

import { POST_COMPARISON_CSV_COLUMNS } from './post-comparison-csv';

const metrics: DetailMetric[] = [
  { id: 'views', label: 'Views', unit: 'count', value: 1000, median: 800, difference: 0.25 },
  { id: 'clicks', label: 'Clicks', unit: 'count', value: null, median: 5, difference: null },
];

describe('POST_COMPARISON_CSV_COLUMNS', () => {
  it('writes each metric with the post value, the account median and the difference', () => {
    expect(toCsv(metrics, POST_COMPARISON_CSV_COLUMNS)).toBe('Metric,This post,Account median,Difference\r\nViews,1000,800,0.25\r\nClicks,,,\r\n');
  });
});
