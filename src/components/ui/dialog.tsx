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
    <DialogOpenContext value={open}>
      <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
        {children}
      </DialogPrimitive.Root>
    </DialogOpenContext>
  );
}


const DialogOpenContext = React.createContext(true);

export interface DialogContentProps {
  
  overlay?: 'full' | 'soft' | 'attention';
  
  layer?: 'in-surface' | 'viewport';
  
  outsideClick?: 'close' | 'keep';
  
  mobile?: 'panel' | 'fullscreen';
  className?: string;
  children: React.ReactNode;
}


export function DialogContent(props: DialogContentProps) {
  
  
  return React.use(DialogOpenContext) ? <DialogLayer {...props} /> : null;
}


function usePageScrollLock() {
  React.useEffect(() => {
    const root = document.documentElement;
    const scrollbar = window.innerWidth - root.clientWidth;
    const previousOverflow = root.style.overflow;
    const previousPadding = root.style.paddingRight;

    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;

    return () => {
      root.style.overflow = previousOverflow;
      root.style.paddingRight = previousPadding;
    };
  }, []);
}


function DialogLayer({
  className,
  children,
  overlay = 'full',
  layer = 'in-surface',
  outsideClick = 'close',
  mobile = 'panel',
}: DialogContentProps) {
  
  
  usePageScrollLock();
  const layerClass = layer === 'viewport' ? 'fixed inset-0 z-50' : 'absolute inset-0 z-10';
  
  
  const veil = (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-auto',
        layerClass,
        overlay === 'soft' ? 'bg-overlay-soft' : 'bg-overlay',
        overlay === 'attention' && 'backdrop-blur-md',
      )}
    />
  );

  return (
    <>
      
      {outsideClick === 'close' ? (
        <DialogPrimitive.Close asChild>{veil}</DialogPrimitive.Close>
      ) : (
        veil
      )}
      
      <div
        className={cn(
          'pointer-events-none grid place-items-center',
          layer === 'viewport'
            ? 'fixed inset-0 z-50 overflow-y-auto overscroll-contain'
            : 'absolute inset-0 z-10',
          mobile === 'fullscreen' ? 'max-sm:p-0' : 'p-2',
        )}
      >
        <DialogPrimitive.Content
          
          
          
          aria-modal="true"
          
          
          
          onInteractOutside={(event) => {
            if (outsideClick === 'keep') event.preventDefault();
          }}
          
          
          aria-describedby={undefined}
          className={cn(
            'pointer-events-auto flex max-w-full flex-col items-center gap-3',
            'rounded-xl border border-border-strong bg-surface p-3 shadow-[var(--shadow-2)] sm:p-4',
            mobile === 'fullscreen'
              ? 'max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0 max-sm:p-4 max-sm:shadow-none'
              : null,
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
