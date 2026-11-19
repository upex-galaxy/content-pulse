'use client';

import type { CsvColumn } from '../csv';

import { Download } from 'lucide-react';

import { toCsv } from '../csv';
import { downloadCsv } from '../download';
import { Button } from '../ui/button';
import { toast } from './toast-store';

export interface ExportCsvButtonProps<T> {
  rows: readonly T[]
  columns: readonly CsvColumn<T>[]
  fileName: string
  className?: string
}

export function ExportCsvButton<T>({ rows, columns, fileName, className }: ExportCsvButtonProps<T>) {
  const exportCsv = () => {
    downloadCsv(fileName, toCsv(rows, columns));
    toast(`Exported ${rows.length} rows to ${fileName}`);
  };
  return (
    <Button size="sm" variant="primary" className={className} onClick={exportCsv} disabled={rows.length === 0} data-testid="export-csv">
      <Download aria-hidden />
      Export CSV
    </Button>
  );
}
