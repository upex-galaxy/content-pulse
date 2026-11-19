import type { CsvColumn } from '@platform/csv';

import type { CompareRow } from './components/compare-table';

export function compareCsvColumns(metricLabel: string, deltaLabel: string): CsvColumn<CompareRow>[] {
  return [
    { header: 'Series', value: row => row.label },
    { header: `${metricLabel} total`, value: row => row.total },
    { header: `${metricLabel} daily average`, value: row => Math.round(row.average) },
    { header: deltaLabel, value: row => (row.baseline ? 'Baseline' : row.delta === null ? '' : row.delta) },
  ];
}
