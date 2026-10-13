import * as React from 'react';
import { cn } from '@/lib/cn';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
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
  );
}

export { Input };
