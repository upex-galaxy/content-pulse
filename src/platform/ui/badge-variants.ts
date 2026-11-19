import { cva } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-medium [&_svg]:size-3',
  {
    variants: {
      variant: {
        success: 'bg-success-soft text-success-strong',
        warning: 'bg-warning-soft text-warning-strong',
        error: 'bg-error-soft text-error-strong',
        info: 'bg-info-soft text-info-strong',
        neutral: 'bg-neutral text-foreground',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);
