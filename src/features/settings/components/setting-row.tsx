import type { ReactNode } from 'react';

import { Label } from '@platform/ui/label';

export interface SettingRowProps {
  label: string
  htmlFor?: string
  hint?: ReactNode
  children: ReactNode
}

export function SettingRow({ label, htmlFor, hint, children }: SettingRowProps) {
  return (
    <div className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="flex min-w-0 flex-col gap-1 sm:max-w-xs">
        {htmlFor ? <Label htmlFor={htmlFor}>{label}</Label> : <span className="text-label text-foreground">{label}</span>}
        {hint != null && <p className="text-caption text-muted-foreground">{hint}</p>}
      </div>
      <div className="flex min-w-0 flex-col items-start gap-1 sm:items-end">{children}</div>
    </div>
  );
}
