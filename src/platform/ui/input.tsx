import type { ComponentProps } from 'react';

import { cn } from '../cn';

export function Input({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return (
    <input
      type={type}
      className={cn('h-9 w-full min-w-0 rounded-md border border-input bg-surface px-2 text-body-sm text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-error', className)}
      {...props}
    />
  );
}
