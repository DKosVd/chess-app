import { CircleNotch } from '@phosphor-icons/react';
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md',
    'text-sm font-medium transition-colors',
    
    
    'motion-safe:active:scale-[0.98]',
    'disabled:pointer-events-none disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  ].join(' '),
  {
    variants: {
      variant: {
        
        
        
        default:
          'bg-accent text-accent-ink shadow-[var(--shadow-1)] hover:bg-accent-hover disabled:bg-surface-2 disabled:text-ink-3 disabled:opacity-100 disabled:shadow-none',
        secondary: 'border border-border bg-surface-2 text-ink hover:bg-surface-3',
        outline: 'border border-border-strong bg-transparent text-ink hover:bg-surface-2',
        
        
        
        
        
        ghost: 'text-ink-2 hover:bg-surface-2 hover:text-ink',
        
        
        
        
        
        
        destructive: 'bg-miss-solid text-on-miss-solid hover:opacity-90',
        
        
        
        
        caution:
          'border border-caution-edge bg-caution-soft text-caution-text hover:border-caution',
        
        
        
        success: 'bg-good text-on-good hover:opacity-90',
        
        
        
        premium:
          '[background-image:var(--premium-gradient)] text-[color:var(--premium-ink)] shadow-[var(--shadow-1)] hover:brightness-110',
        
        
        
        
        
        soft: 'border border-accent-edge bg-accent-soft text-ink hover:border-accent',
      },
      size: {
        
        
        default: 'h-control-md px-4 py-2',
        sm: 'h-control-sm rounded-md px-3 text-[15px]',
        lg: 'h-control-lg rounded-md px-5 text-[17px]',
        icon: 'size-control-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  
  loading?: boolean;
}

function Button({
  className,
  variant,
  size,
  type = 'button',
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      
      
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading ? <CircleNotch aria-hidden="true" className="motion-safe:animate-spin" /> : null}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
