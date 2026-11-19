'use client';

import { useId } from 'react';

import { cn } from '../cn';
import { Select } from '../ui/select';

export interface MetricOption<T extends string> {
  id: T
  label: string
}

export interface MetricPickerProps<T extends string> {
  options: readonly MetricOption<T>[]
  value: T
  onChange: (value: T) => void
  label?: string
  className?: string
}

export function MetricPicker<T extends string>({ options, value, onChange, label = 'Metric', className }: MetricPickerProps<T>) {
  const id = useId();
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <label htmlFor={id} className="text-label text-muted-foreground">{label}</label>
      <Select id={id} value={value} onChange={event => onChange(event.target.value as T)} className="min-w-40">
        {options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
      </Select>
    </div>
  );
}
