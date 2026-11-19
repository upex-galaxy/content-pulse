import type { ComponentProps } from 'react';

import { cn } from '../cn';

export function Label({ className, ...props }: ComponentProps<'label'>) {
  return <label className={cn('text-label text-foreground', className)} {...props} />;
}
