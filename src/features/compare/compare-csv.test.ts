import type { CompareRow } from './components/compare-table';
import { toCsv } from '@platform/csv';

import { describe, expect, it } from 'bun:test';

import { compareCsvColumns } from './compare-csv';

const rows: CompareRow[] = [
  { key: 'youtube', label: 'YouTube', color: 'youtube', total: 1200, average: 40.4, delta: null, baseline: true },
  { key: 'tiktok', label: 'TikTok', color: 'tiktok', total: 900, average: 30, delta: -0.25, baseline: false },
  { key: 'x', label: 'X', color: 'current', total: 10, average: 1, delta: null, baseline: false },
];

describe('compareCsvColumns', () => {
  it('writes one record per series with raw totals, rounded averages and the change', () => {
    const csv = toCsv(rows, compareCsvColumns('Reach', 'Change vs first series'));
    expect(csv).toBe([
      'Series,Reach total,Reach daily average,Change vs first series',
      'YouTube,1200,40,Baseline',
      'TikTok,900,30,-0.25',
      'X,10,1,',
      '',
    ].join('\r\n'));
  });
});
