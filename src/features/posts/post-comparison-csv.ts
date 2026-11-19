import type { CsvColumn } from '@platform/csv';

import type { DetailMetric } from './post-detail-model';

export const POST_COMPARISON_CSV_COLUMNS: readonly CsvColumn<DetailMetric>[] = [
  { header: 'Metric', value: metric => metric.label },
  { header: 'This post', value: metric => metric.value },
  { header: 'Account median', value: metric => (metric.value === null ? null : metric.median) },
  { header: 'Difference', value: metric => metric.difference },
];
