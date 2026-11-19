export type SortDirection = 'asc' | 'desc';

export type CellValue = string | number | null;

export interface TableColumnModel<T> {
  id: string
  value: (row: T) => CellValue
  searchable?: boolean
}

export interface TableState {
  sort: { columnId: string, direction: SortDirection } | null
  search: string
  filters: Record<string, string[]>
  page: number
  pageSize: number
}

export interface TableView<T> {
  rows: T[]
  pageRows: T[]
  page: number
  pageCount: number
  total: number
}

export function initialTableState(overrides: Partial<TableState> = {}): TableState {
  return { sort: null, search: '', filters: {}, page: 0, pageSize: 50, ...overrides };
}

function compareCells(a: CellValue, b: CellValue): number {
  if (a === b) {
    return 0;
  }
  if (a === null) {
    return 1;
  }
  if (b === null) {
    return -1;
  }
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b));
}

export function filterRows<T>(rows: readonly T[], columns: readonly TableColumnModel<T>[], state: Pick<TableState, 'search' | 'filters'>): T[] {
  const needle = state.search.trim().toLowerCase();
  const searchable = columns.filter(column => column.searchable);
  const active = Object.entries(state.filters)
    .filter(([, values]) => values.length > 0)
    .map(([id, values]) => ({ column: columns.find(column => column.id === id), values: new Set(values) }))
    .filter((entry): entry is { column: TableColumnModel<T>, values: Set<string> } => entry.column !== undefined);
  return rows.filter((row) => {
    for (const { column, values } of active) {
      if (!values.has(String(column.value(row) ?? ''))) {
        return false;
      }
    }
    if (!needle) {
      return true;
    }
    return searchable.some(column => String(column.value(row) ?? '').toLowerCase().includes(needle));
  });
}

export function sortRows<T>(rows: readonly T[], columns: readonly TableColumnModel<T>[], sort: TableState['sort']): T[] {
  const column = sort ? columns.find(candidate => candidate.id === sort.columnId) : undefined;
  if (!sort || !column) {
    return [...rows];
  }
  const sign = sort.direction === 'asc' ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index, key: column.value(row) }))
    .sort((a, b) => {
      if (a.key === null || b.key === null) {
        return compareCells(a.key, b.key) || a.index - b.index;
      }
      return sign * compareCells(a.key, b.key) || a.index - b.index;
    })
    .map(entry => entry.row);
}

export function applyTableState<T>(rows: readonly T[], columns: readonly TableColumnModel<T>[], state: TableState): TableView<T> {
  const sorted = sortRows(filterRows(rows, columns, state), columns, state.sort);
  const pageCount = Math.max(1, Math.ceil(sorted.length / state.pageSize));
  const page = Math.min(Math.max(0, state.page), pageCount - 1);
  const start = page * state.pageSize;
  return { rows: sorted, pageRows: sorted.slice(start, start + state.pageSize), page, pageCount, total: sorted.length };
}

export function stepPage<T>(view: TableView<T>, delta: number): number {
  return Math.min(Math.max(0, view.page + delta), view.pageCount - 1);
}

export function pagerLabel<T>(view: TableView<T>): string {
  return `Page ${view.page + 1} of ${view.pageCount}`;
}

export function nextSort(current: TableState['sort'], columnId: string): TableState['sort'] {
  if (!current || current.columnId !== columnId) {
    return { columnId, direction: 'desc' };
  }
  return current.direction === 'desc' ? { columnId, direction: 'asc' } : null;
}

export function distinctValues<T>(rows: readonly T[], column: TableColumnModel<T>): string[] {
  return [...new Set(rows.map(row => String(column.value(row) ?? '')))].filter(Boolean).sort((a, b) => a.localeCompare(b));
}
