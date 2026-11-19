import type { IsoDate } from '@platform/dates';

export function DayHeader({ date, isReference }: { date: IsoDate, isReference: boolean }) {
  return (
    <span
      aria-current={isReference ? 'date' : undefined}
      className={`self-start rounded-full px-1.5 text-caption tabular-nums ${isReference ? 'bg-primary font-semibold text-primary-foreground' : ''}`}
    >
      {Number(date.slice(8))}
    </span>
  );
}
