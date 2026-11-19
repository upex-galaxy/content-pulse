import { Activity } from 'lucide-react';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-h3 text-foreground">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Activity aria-hidden className="size-4" />
      </span>
      <span className={compact ? 'sr-only lg:not-sr-only' : undefined}>Content Pulse</span>
    </span>
  );
}
