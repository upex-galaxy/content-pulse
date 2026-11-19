import type { ReactNode } from 'react';

import { cn } from '../cn';

export function PageHeader({ title, description, actions, className }: { title: string, description?: string, actions?: ReactNode, className?: string }) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-3', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-h1 text-foreground">{title}</h1>
        {description && <p className="max-w-prose text-body-sm text-muted-foreground">{description}</p>}
      </div>
      {actions != null && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
