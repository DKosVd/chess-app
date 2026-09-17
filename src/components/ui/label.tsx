import * as React from 'react';
import { cn } from '@/lib/cn';

const Label = React.forwardRef<HTMLLabelElement, React.ComponentProps<'label'>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn('text-[13px] leading-none font-medium text-ink-2 select-none', className)}
      {...props}
    />
  ),
);
Label.displayName = 'Label';

export { Label };
