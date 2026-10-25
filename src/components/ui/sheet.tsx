import { X } from '@phosphor-icons/react';
import * as React from 'react';
import * as SheetPrimitive from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';




const sheetVariants = cva(
  'fixed z-50 flex flex-col gap-3 border-border bg-surface text-ink shadow-[var(--shadow-3)]',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 border-b data-[state=open]:animate-in data-[state=open]:slide-in-from-top',
        bottom:
          'inset-x-0 bottom-0 border-t data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom',
        left: 'inset-y-0 left-0 h-full w-[min(17rem,85vw)] border-r data-[state=open]:animate-in data-[state=open]:slide-in-from-left',
        right:
          'inset-y-0 right-0 h-full w-[min(17rem,85vw)] border-l data-[state=open]:animate-in data-[state=open]:slide-in-from-right',
      },
    },
    defaultVariants: { side: 'right' },
  },
);


export function Sheet({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <SheetPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </SheetPrimitive.Root>
  );
}


export function SheetOverlay({ className }: { className?: string }) {
  return (
    <SheetPrimitive.Overlay
      className={cn(
        'fixed inset-0 z-50 bg-overlay',
        'data-[state=open]:animate-in data-[state=open]:fade-in-0',
        className,
      )}
    />
  );
}


export function SheetContent({
  side = 'right',
  closeLabel,
  className,
  children,
}: VariantProps<typeof sheetVariants> & {
  
  closeLabel: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <SheetPrimitive.Portal>
      <SheetOverlay />
      <SheetPrimitive.Content
        
        aria-describedby={undefined}
        className={cn(sheetVariants({ side }), className)}
      >
        {children}
        <SheetPrimitive.Close asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={closeLabel}
            className="absolute top-1.5 right-1.5 size-11"
          >
            <X aria-hidden="true" />
          </Button>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}


export function SheetHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('flex shrink-0 flex-col gap-1 px-3 pt-3 pr-14', className)}>{children}</div>
  );
}


export function SheetTitle({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <SheetPrimitive.Title className={cn('text-sm font-semibold text-ink', className)}>
      {children}
    </SheetPrimitive.Title>
  );
}
