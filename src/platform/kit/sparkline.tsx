import { cn } from '../cn';
import { linePath } from './chart-scale';

export function Sparkline({ values, className }: { values: readonly number[], className?: string }) {
  if (values.length < 2) {
    return null;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const scale = { min: min === max ? min - 1 : min, max: min === max ? max + 1 : max };
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={cn('h-8 w-full overflow-visible', className)}>
      <path d={linePath(values, scale)} fill="none" className="stroke-primary" strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
