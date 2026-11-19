'use client';

import type { ReactNode } from 'react';

import type { CsvValue } from '../csv';
import type { TableColumnModel, TableState } from '../table-model';

import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3, Download, Filter, Search } from 'lucide-react';
import { useId, useMemo, useState } from 'react';

import { cn } from '../cn';
import { toCsv } from '../csv';
import { downloadCsv } from '../download';
import { applyTableState, distinctValues, initialTableState, nextSort, pagerLabel, stepPage } from '../table-model';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { EmptyState } from './states';
import { toast } from './toast-store';

export interface DataTableColumn<T> extends TableColumnModel<T> {
  header: string
  align?: 'left' | 'right'
  sortable?: boolean
  filterable?: boolean
  hideable?: boolean
  defaultHidden?: boolean
  render?: (row: T) => ReactNode
  csv?: (row: T) => CsvValue
  formatFilterValue?: (value: string) => string
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[]
  rows: readonly T[]
  getRowId: (row: T) => string
  caption: string
  csvFileName?: string
  initialState?: Partial<TableState>
  emptyTitle?: string
  emptyDescription?: string
  toolbar?: ReactNode
  className?: string
}

function CheckList({ options, selected, onToggle, format }: { options: string[], selected: string[], onToggle: (value: string) => void, format?: (value: string) => string }) {
  return (
    <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
      {options.map(option => (
        <li key={option}>
          <label className="flex cursor-pointer items-center gap-2 rounded-sm px-1 py-1 text-body-sm hover:bg-neutral">
            <input type="checkbox" className="size-4 accent-primary" checked={selected.includes(option)} onChange={() => onToggle(option)} />
            {format ? format(option) : option}
          </label>
        </li>
      ))}
    </ul>
  );
}

function SortIcon({ direction }: { direction: 'asc' | 'desc' | null }) {
  if (direction === 'asc') {
    return <ArrowUp aria-hidden className="size-3.5" />;
  }
  if (direction === 'desc') {
    return <ArrowDown aria-hidden className="size-3.5" />;
  }
  return <ArrowUpDown aria-hidden className="size-3.5 opacity-50" />;
}

export function DataTable<T>({ columns, rows, getRowId, caption, csvFileName, initialState, emptyTitle = 'No rows match', emptyDescription = 'Clear the search or the column filters, or widen the date range.', toolbar, className }: DataTableProps<T>) {
  const searchId = useId();
  const [state, setState] = useState<TableState>(() => initialTableState(initialState));
  const [hidden, setHidden] = useState<string[]>(() => columns.filter(column => column.defaultHidden).map(column => column.id));
  const view = useMemo(() => applyTableState(rows, columns, state), [rows, columns, state]);
  const visible = columns.filter(column => !hidden.includes(column.id));
  const filterable = columns.filter(column => column.filterable);
  const update = (patch: Partial<TableState>) => setState(current => ({ ...current, page: 0, ...patch }));

  const toggleFilter = (columnId: string, value: string) => {
    const current = state.filters[columnId] ?? [];
    const next = current.includes(value) ? current.filter(item => item !== value) : [...current, value];
    update({ filters: { ...state.filters, [columnId]: next } });
  };

  const exportCsv = () => {
    if (!csvFileName) {
      return;
    }
    const csv = toCsv(view.rows, visible.map(column => ({ header: column.header, value: (row: T) => (column.csv ?? column.value)(row) })));
    downloadCsv(csvFileName, csv);
    toast(`Exported ${view.total} rows to ${csvFileName}`);
  };

  const first = view.total === 0 ? 0 : view.page * state.pageSize + 1;
  const last = Math.min(view.total, (view.page + 1) * state.pageSize);

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1 sm:max-w-xs">
          <label htmlFor={searchId} className="sr-only">Search</label>
          <Search aria-hidden className="pointer-events-none absolute left-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id={searchId} type="search" data-testid="table-search" placeholder="Search" value={state.search} onChange={event => update({ search: event.target.value })} className="pl-8" />
        </div>
        {filterable.map((column) => {
          const count = state.filters[column.id]?.length ?? 0;
          return (
            <Popover key={column.id}>
              <PopoverTrigger asChild>
                <Button size="sm" variant="secondary" data-testid={`table-filter-${column.id}`}>
                  <Filter aria-hidden />
                  {column.header}
                  {count > 0 && (
                    <span className="tabular-nums">
                      (
                      {count}
                      )
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-60" aria-label={`Filter by ${column.header}`} data-testid={`table-filter-${column.id}-menu`}>
                <CheckList options={distinctValues(rows, column)} selected={state.filters[column.id] ?? []} onToggle={value => toggleFilter(column.id, value)} format={column.formatFilterValue} />
              </PopoverContent>
            </Popover>
          );
        })}
        <Popover>
          <PopoverTrigger asChild>
            <Button size="sm" variant="secondary" data-testid="table-columns">
              <Columns3 aria-hidden />
              Columns
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-60" align="end" aria-label="Visible columns" data-testid="table-columns-menu">
            <CheckList
              options={columns.filter(column => column.hideable !== false).map(column => column.id)}
              selected={columns.filter(column => !hidden.includes(column.id)).map(column => column.id)}
              onToggle={id => setHidden(current => (current.includes(id) ? current.filter(item => item !== id) : visible.length > 1 ? [...current, id] : current))}
              format={id => columns.find(column => column.id === id)?.header ?? id}
            />
          </PopoverContent>
        </Popover>
        {toolbar}
        {csvFileName && (
          <Button size="sm" variant="primary" className="ml-auto" onClick={exportCsv} disabled={view.total === 0} data-testid="table-export">
            <Download aria-hidden />
            Export CSV
          </Button>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-body-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-neutral text-label text-muted-foreground">
            <tr>
              {visible.map((column) => {
                const direction = state.sort?.columnId === column.id ? state.sort.direction : null;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : column.sortable ? 'none' : undefined}
                    className={cn('whitespace-nowrap px-2 py-2 font-medium', column.align === 'right' ? 'text-right' : 'text-left')}
                  >
                    {column.sortable
                      ? (
                          <button type="button" onClick={() => update({ sort: nextSort(state.sort, column.id) })} className={cn('inline-flex items-center gap-1 rounded-sm hover:text-foreground', column.align === 'right' && 'flex-row-reverse')}>
                            {column.header}
                            <SortIcon direction={direction} />
                          </button>
                        )
                      : column.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {view.pageRows.map(row => (
              <tr key={getRowId(row)} className="border-t border-border bg-card">
                {visible.map(column => (
                  <td key={column.id} className={cn('px-2 py-2 align-top', column.align === 'right' ? 'text-right tabular-nums' : 'text-left')}>
                    {column.render ? column.render(row) : (column.value(row) ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {view.total === 0 && <EmptyState title={emptyTitle} description={emptyDescription} />}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground">
        <p aria-live="polite" className="tabular-nums" data-testid="table-range">
          {view.total === 0 ? 'No rows' : `Showing ${first} to ${last} of ${view.total}`}
        </p>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setState(current => ({ ...current, page: stepPage(view, -1) }))} disabled={view.page === 0} data-testid="table-page-previous">
            <ChevronLeft aria-hidden />
            Previous
          </Button>
          <span className="tabular-nums" data-testid="table-page-label">{pagerLabel(view)}</span>
          <Button size="sm" variant="secondary" onClick={() => setState(current => ({ ...current, page: stepPage(view, 1) }))} disabled={view.page >= view.pageCount - 1} data-testid="table-page-next">
            Next
            <ChevronRight aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}
