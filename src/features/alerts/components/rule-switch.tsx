'use client';

import { cn } from '@platform/cn';

export interface RuleSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  testId?: string
}

export function RuleSwitch({ checked, onChange, label, testId }: RuleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-testid={testId}
      onClick={() => onChange(!checked)}
      className={cn('relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent transition-colors', checked ? 'bg-primary' : 'bg-muted-foreground/40')}
    >
      <span aria-hidden className={cn('inline-block size-4 rounded-full bg-surface shadow-sm transition-transform', checked ? 'translate-x-4' : 'translate-x-0.5')} />
    </button>
  );
}
