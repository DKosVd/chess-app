import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import { TONE } from '@/ui/tone';


const badgeVariants = cva(
  [
    'inline-flex min-w-0 items-center gap-1 rounded-full border font-medium whitespace-nowrap',
    'transition-colors',
  ].join(' '),
  {
    variants: {
      
      
      variant: TONE,
      size: {
        sm: 'px-2 py-0.5 text-[13px]',
        md: 'px-2 py-0.5 text-[14px]',
        lg: 'px-2.5 py-1 text-[15px]',
      },
    },
    defaultVariants: {
      
      
      
      
      
      variant: 'accent',
      size: 'md',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}


export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}
