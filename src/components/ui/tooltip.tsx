import * as React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from '@/lib/cn';


export interface TooltipProps {
  
  label: string;
  
  side?: 'top' | 'right' | 'bottom' | 'left';
  
  children: React.ReactNode;
}


export function Tooltip({ label, side = 'top', children }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={0}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={8}
            className={cn(
              
              
              'z-50 max-w-64 rounded-md border border-border-strong bg-surface-2 px-2 py-1',
              'text-xs leading-snug font-medium text-balance text-ink shadow-[var(--shadow-2)]',
            )}
          >
            {label}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
