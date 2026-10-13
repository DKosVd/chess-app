import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/lib/cn';


function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-border-strong bg-surface-2 transition-colors',
        'data-[state=checked]:border-accent data-[state=checked]:bg-accent',
        
        'hit-target',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block size-3.5 rounded-full bg-surface transition-transform',
          'translate-x-0.5 data-[state=checked]:translate-x-[18px] data-[state=checked]:bg-accent-ink',
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
