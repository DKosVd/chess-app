import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';


const badgeVariants = cva(
  [
    'inline-flex min-w-0 items-center gap-1 rounded-full border font-medium whitespace-nowrap',
    'transition-colors',
  ].join(' '),
  {
    variants: {
      variant: {
        neutral: 'border-border bg-surface-2 text-ink-2',
        accent: 'border-accent-edge bg-accent-soft text-accent-text',
        premium: 'border-gold-edge bg-gold-soft text-gold-text',
        success: 'border-good-edge bg-good-soft text-good-text',
        warning: 'border-hint-edge bg-hint-soft text-hint-text',
        danger: 'border-miss-edge bg-miss-soft text-miss-text',
        info: 'border-info-edge bg-info-soft text-info-text',
        live: 'border-live-edge bg-live-soft text-live-text',
      },
      size: {
        sm: 'px-2 py-0.5 text-[11px]',
        md: 'px-2 py-0.5 text-[12px]',
        lg: 'px-2.5 py-1 text-[13px]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
      size: 'md',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}


export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}
