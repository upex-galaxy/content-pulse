export type CsvValue = string | number | boolean | null | undefined;

export interface CsvColumn<T> {
  header: string
  value: (row: T) => CsvValue
}

const CRLF = '\r\n';
const NEEDS_QUOTES = /[",\r\n]/;
const FORMULA_START = /^[=+\-@\t\r]/;

export function escapeCsvField(value: CsvValue): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  const guarded = FORMULA_START.test(value) ? `'${value}` : value;
  const text = guarded.replace(/\r\n|\r|\n/g, CRLF);
  return NEEDS_QUOTES.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[]): string {
  const lines = [columns.map(column => escapeCsvField(column.header)).join(',')];
  for (const row of rows) {
    lines.push(columns.map(column => escapeCsvField(column.value(row))).join(','));
  }
  return lines.join(CRLF) + CRLF;
}

export function csvFileName(parts: { view: string, from: string, to: string }): string {
  return `content-pulse-${parts.view}-${parts.from}-${parts.to}.csv`;
}
