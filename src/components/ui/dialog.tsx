import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@/lib/cn';


export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  );
}


export function DialogContent({
  className,
  children,
  overlay = 'full',
}: {
  
  overlay?: 'full' | 'soft';
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      
      <DialogPrimitive.Close asChild>
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-auto absolute inset-0 z-10',
            overlay === 'soft' ? 'bg-overlay-soft' : 'bg-overlay',
          )}
        />
      </DialogPrimitive.Close>
      
      <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center p-2">
        <DialogPrimitive.Content
          
          
          
          aria-modal="true"
          
          
          aria-describedby={undefined}
          className={cn(
            'pointer-events-auto flex max-w-full flex-col items-center gap-3 rounded-xl border border-border-strong bg-surface p-3 shadow-[var(--shadow-2)] sm:p-4',
            className,
          )}
        >
          {children}
        </DialogPrimitive.Content>
      </div>
    </>
  );
}


export function DialogTitle({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <DialogPrimitive.Title className={cn('text-[13px] font-medium text-ink-2', className)}>
      {children}
    </DialogPrimitive.Title>
  );
}


export function DialogClose({ children }: { children: React.ReactElement }) {
  return <DialogPrimitive.Close asChild>{children}</DialogPrimitive.Close>;
}
