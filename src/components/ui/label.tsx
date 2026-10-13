import * as React from 'react';
import { cn } from '@/lib/cn';

function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return (
    <label
      className={cn('text-[13px] leading-none font-medium text-ink-2 select-none', className)}
      {...props}
    />
  );
}

export { Label };
