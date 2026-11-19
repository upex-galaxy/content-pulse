import { cn } from '@platform/cn';
import { useId } from 'react';

export interface ChoiceOption<T extends string> {
  value: T
  label: string
}

export interface ChoiceGroupProps<T extends string> {
  name: string
  label: string
  value: T
  options: readonly ChoiceOption<T>[]
  onChange: (value: T) => void
  testId: string
}

export function ChoiceGroup<T extends string>({ name, label, value, options, onChange, testId }: ChoiceGroupProps<T>) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} data-testid={testId} className="inline-flex rounded-md border border-input bg-surface p-0.5">
      {options.map(option => (
        <label
          key={option.value}
          htmlFor={`${id}-${option.value}`}
          className={cn(
            'cursor-pointer rounded-sm px-3 py-1.5 text-label text-muted-foreground has-[:focus-visible]:[outline-style:solid] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary',
            value === option.value && 'bg-primary text-primary-foreground',
          )}
        >
          <input
            id={`${id}-${option.value}`}
            type="radio"
            name={`${name}-${id}`}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            data-testid={`${testId}-${option.value}`}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
