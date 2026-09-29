import * as React from 'react';
import { cn } from '@/lib/cn';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-control-md w-full rounded-md border border-border-strong bg-surface-2 px-3 py-2 text-sm text-ink',
        'placeholder:text-ink-3 transition-colors',
        'focus-visible:border-accent',
        
        'aria-invalid:border-miss',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export { Input };
