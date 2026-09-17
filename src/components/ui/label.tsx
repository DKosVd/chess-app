import * as React from 'react';
import { cn } from '@/lib/cn';

const Label = React.forwardRef<HTMLLabelElement, React.ComponentProps<'label'>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn('plate text-[0.6875rem] leading-none text-ink-3 select-none', className)}
      {...props}
    />
  ),
);
Label.displayName = 'Label';

export { Label };
