import type { TableColumnModel } from './table-model';

import { describe, expect, it } from 'bun:test';

import { applyTableState, distinctValues, initialTableState, nextSort, pagerLabel, stepPage } from './table-model';

interface Row {
  id: string
  title: string
  platform: string
  rate: number | null
}

const rows: Row[] = [
  { id: 'a', title: 'Launch recap', platform: 'youtube', rate: 0.05 },
  { id: 'b', title: 'Behind the scenes', platform: 'tiktok', rate: 0.09 },
  { id: 'c', title: 'Launch teaser', platform: 'tiktok', rate: null },
  { id: 'd', title: 'Weekly tips', platform: 'linkedin', rate: 0.09 },
];

const columns: TableColumnModel<Row>[] = [
  { id: 'title', value: row => row.title, searchable: true },
  { id: 'platform', value: row => row.platform },
  { id: 'rate', value: row => row.rate },
];

describe('applyTableState', () => {
  it('sorts descending with stable ties and nulls last', () => {
    const view = applyTableState(rows, columns, initialTableState({ sort: { columnId: 'rate', direction: 'desc' } }));
    expect(view.rows.map(row => row.id)).toEqual(['b', 'd', 'a', 'c']);
  });

  it('keeps nulls last when ascending', () => {
    const view = applyTableState(rows, columns, initialTableState({ sort: { columnId: 'rate', direction: 'asc' } }));
    expect(view.rows.map(row => row.id)).toEqual(['a', 'b', 'd', 'c']);
  });

  it('combines a text search and a column filter', () => {
    const view = applyTableState(rows, columns, initialTableState({ search: 'launch', filters: { platform: ['tiktok'] } }));
    expect(view.rows.map(row => row.id)).toEqual(['c']);
  });

  it('paginates and clamps the page', () => {
    const view = applyTableState(rows, columns, initialTableState({ pageSize: 3, page: 9 }));
    expect(view.pageCount).toBe(2);
    expect(view.page).toBe(1);
    expect(view.pageRows.map(row => row.id)).toEqual(['d']);
  });
});

describe('nextSort', () => {
  it('cycles descending, ascending, off', () => {
    const first = nextSort(null, 'rate');
    const second = nextSort(first, 'rate');
    expect(first).toEqual({ columnId: 'rate', direction: 'desc' });
    expect(second).toEqual({ columnId: 'rate', direction: 'asc' });
    expect(nextSort(second, 'rate')).toBeNull();
  });
});

describe('distinctValues', () => {
  it('lists sorted distinct values', () => {
    expect(distinctValues(rows, columns[1])).toEqual(['linkedin', 'tiktok', 'youtube']);
  });
});

describe('stepPage', () => {
  const many = Array.from({ length: 1500 }, (_, index) => ({ id: String(index), title: 'x', platform: 'youtube', rate: 0 }));

  it('moves one page from the clamped page after the rows shrink', () => {
    const stale = initialTableState({ page: 30 });
    expect(applyTableState(many, columns, stale).page).toBe(29);
    const shrunk = many.slice(0, 150);
    const view = applyTableState(shrunk, columns, stale);
    expect(view.page).toBe(2);
    expect(stepPage(view, -1)).toBe(1);
    expect(stepPage(view, 1)).toBe(2);
  });

  it('never leaves the page range', () => {
    const view = applyTableState(rows, columns, initialTableState({ pageSize: 2 }));
    expect(stepPage(view, -1)).toBe(0);
    expect(stepPage(view, 5)).toBe(1);
  });
});

describe('pagerLabel', () => {
  it('keeps the spaces between the words and numbers', () => {
    const view = applyTableState(rows, columns, initialTableState({ pageSize: 2 }));
    expect(pagerLabel(view)).toBe('Page 1 of 2');
  });
});
