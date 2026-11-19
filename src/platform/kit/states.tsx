import type { ReactNode } from 'react';

import { AlertCircle, SearchX } from 'lucide-react';

import { cn } from '../cn';

export interface StateProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ title, description, action, className }: StateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 rounded-lg bg-card p-8 text-center text-muted-foreground', className)}>
      <SearchX aria-hidden className="size-6" />
      <p className="text-body-md font-medium text-foreground">{title}</p>
      {description && <p className="max-w-prose text-body-sm">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title, description, action, className }: StateProps) {
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-2 rounded-lg bg-card p-8 text-center', className)}>
      <AlertCircle aria-hidden className="size-6 text-error" />
      <p className="text-body-md font-medium text-foreground">{title}</p>
      {description && <p className="max-w-prose text-body-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  );
}
