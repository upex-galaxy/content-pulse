#!/usr/bin/env bun
// eslint-disable-next-line guard/feature-door -- the benchmark times the real post columns, which the posts door does not export
import type { PostRow } from '@features/posts/post-rows';
import type { TableState } from '@platform/table-model';

import { generateDataset } from '@adapters/mock-data';
// eslint-disable-next-line guard/feature-door -- the benchmark times the real post columns, which the posts door does not export
import { buildPostRows, POST_COLUMNS } from '@features/posts/post-rows';
import { toCsv } from '@platform/csv';
import { applyTableState, filterRows, initialTableState, sortRows } from '@platform/table-model';

const RUNS = 25;
const ALL_PLATFORMS = ['youtube', 'instagram', 'facebook', 'tiktok', 'linkedin'] as const;
const WINDOW = { from: '2025-11-01', to: '2026-10-31', days: 365 };
const BUDGET_MS = { generation: 50, filterOrSort: 100 };

interface Timing {
  label: string
  group: 'generation' | 'filterOrSort' | 'info'
  runs: number[]
}

function measure(label: string, group: Timing['group'], fn: () => unknown): Timing {
  const runs: number[] = [];
  for (let index = 0; index < RUNS; index++) {
    const start = performance.now();
    fn();
    runs.push(performance.now() - start);
  }
  return { label, group, runs };
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function state(overrides: Partial<TableState>): TableState {
  return initialTableState(overrides);
}

const columns = POST_COLUMNS.map(column => ({ id: column.id, value: column.value, searchable: column.searchable }));

const generation = measure('generateDataset (seeded, 365 days, all platforms)', 'generation', () => generateDataset());
const firstDataset = generateDataset();
const rows: PostRow[] = buildPostRows({ range: WINDOW, platforms: ALL_PLATFORMS }, firstDataset);

const scenarios: Timing[] = [
  measure('filter: platform = youtube', 'filterOrSort', () => filterRows(rows, columns, { search: '', filters: { platform: ['youtube'] } })),
  measure('filter: format = short + reel', 'filterOrSort', () => filterRows(rows, columns, { search: '', filters: { format: ['short', 'reel'] } })),
  measure('filter: platform + format + campaign', 'filterOrSort', () => filterRows(rows, columns, { search: '', filters: { platform: ['instagram', 'tiktok'], format: ['reel', 'short'], campaign: [rows[0].campaign] } })),
  measure('search: "a" (matches almost every row)', 'filterOrSort', () => filterRows(rows, columns, { search: 'a', filters: {} })),
  measure('search: "growth" (title, tags, campaign)', 'filterOrSort', () => filterRows(rows, columns, { search: 'growth', filters: {} })),
  measure('search + filter combined', 'filterOrSort', () => filterRows(rows, columns, { search: 'live', filters: { platform: ['youtube', 'facebook'] } })),
  measure('sort: impressions desc (number)', 'filterOrSort', () => sortRows(rows, columns, { columnId: 'impressions', direction: 'desc' })),
  measure('sort: title asc (localeCompare)', 'filterOrSort', () => sortRows(rows, columns, { columnId: 'title', direction: 'asc' })),
  measure('sort: date desc (ISO string)', 'filterOrSort', () => sortRows(rows, columns, { columnId: 'date', direction: 'desc' })),
  measure('sort: completionRate asc (nulls last)', 'filterOrSort', () => sortRows(rows, columns, { columnId: 'completionRate', direction: 'asc' })),
  measure('view: filter + search + sort + page (applyTableState)', 'filterOrSort', () => applyTableState(rows, columns, state({ search: 'a', filters: { platform: ['youtube', 'tiktok'] }, sort: { columnId: 'title', direction: 'asc' } }))),
  measure('view: sort only, no filter (applyTableState)', 'filterOrSort', () => applyTableState(rows, columns, state({ sort: { columnId: 'engagementRate', direction: 'desc' } }))),
  measure('build 1 range of rows (buildPostRows)', 'info', () => buildPostRows({ range: WINDOW, platforms: ALL_PLATFORMS }, firstDataset)),
  measure('export all rows to CSV (toCsv)', 'info', () => toCsv(rows, POST_COLUMNS.map(column => ({ header: column.header, value: (row: PostRow) => (column.csv ?? column.value)(row) })))),
];

function line(timing: Timing, budget: number | null): string {
  const med = median(timing.runs);
  const worst = Math.max(...timing.runs);
  const verdict = budget === null ? '' : worst <= budget ? 'ok' : 'OVER';
  return `| ${timing.label} | ${med.toFixed(2)} | ${worst.toFixed(2)} | ${budget === null ? 'n/a' : budget} | ${verdict} |`;
}

console.log(`rows: ${rows.length} posts in ${WINDOW.from}..${WINDOW.to}, dataset posts: ${firstDataset.posts.length}, runs per case: ${RUNS}, runtime: bun ${Bun.version}`);
console.log(`cold first call of generateDataset: ${generation.runs[0].toFixed(2)} ms`);
console.log('');
console.log('| Case | Median ms | Worst ms | Budget ms | Verdict |');
console.log('|---|---|---|---|---|');
console.log(line(generation, BUDGET_MS.generation));
for (const timing of scenarios) {
  console.log(line(timing, timing.group === 'filterOrSort' ? BUDGET_MS.filterOrSort : null));
}

const worstSelector = Math.max(...scenarios.filter(timing => timing.group === 'filterOrSort').map(timing => Math.max(...timing.runs)));
const worstGeneration = Math.max(...generation.runs);
console.log('');
console.log(`filter or sort worst: ${worstSelector.toFixed(2)} ms (budget ${BUDGET_MS.filterOrSort}): ${worstSelector <= BUDGET_MS.filterOrSort ? 'MET' : 'MISSED'}`);
console.log(`generation worst: ${worstGeneration.toFixed(2)} ms (budget ${BUDGET_MS.generation}): ${worstGeneration <= BUDGET_MS.generation ? 'MET' : 'MISSED'}`);
