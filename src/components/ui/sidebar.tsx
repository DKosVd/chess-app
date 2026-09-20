import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { Slot } from '@radix-ui/react-slot';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { PanelLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';




const WIDTH_EXPANDED = 'w-[16rem]';

const WIDTH_COLLAPSED = 'w-[3rem]';

const WIDTH_MOBILE = 'w-[min(17rem,85vw)]';


const SHORTCUT_KEY = 'b';

const MOBILE_MEDIA_QUERY = '(max-width: 1023px)';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';


export const PEEK_OPEN_MS = 180;
export const PEEK_CLOSE_MS = 420;


function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = React.useState(false);

  React.useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, [query]);

  return matches;
}


function useIsMobile(): boolean {
  return useMediaQuery(MOBILE_MEDIA_QUERY);
}


export function canPeekSidebar({
  open,
  isMobile,
  finePointer,
}: {
  open: boolean;
  isMobile: boolean;
  finePointer: boolean;
}): boolean {
  return !open && !isMobile && finePointer;
}


function useSidebarPeek(open: boolean, isMobile: boolean) {
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const allowed = canPeekSidebar({ open, isMobile, finePointer });
  const [pointerInside, setPointerInside] = React.useState(false);
  const [peeking, setPeeking] = React.useState(false);
  const timer = React.useRef<number | null>(null);

  const clear = React.useCallback(() => {
    if (timer.current === null) return;
    window.clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const schedule = React.useCallback(
    (ms: number, next: boolean) => {
      clear();
      timer.current = window.setTimeout(() => {
        timer.current = null;
        setPeeking(next);
      }, ms);
    },
    [clear],
  );

  
  React.useEffect(() => {
    if (allowed) return;
    clear();
    setPointerInside(false);
    setPeeking(false);
  }, [allowed, clear]);

  
  React.useEffect(() => clear, [clear]);

  const cancel = React.useCallback(() => {
    clear();
    setPointerInside(false);
    setPeeking(false);
  }, [clear]);

  
  React.useEffect(() => {
    if (!peeking) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cancel, peeking]);

  const onPointerEnter = React.useCallback(() => {
    if (!allowed) return;
    setPointerInside(true);
    schedule(PEEK_OPEN_MS, true);
  }, [allowed, schedule]);

  const onPointerLeave = React.useCallback(() => {
    if (!allowed) return;
    setPointerInside(false);
    schedule(PEEK_CLOSE_MS, false);
  }, [allowed, schedule]);

  return { peeking: allowed && peeking, pointerInside, onPointerEnter, onPointerLeave, cancel };
}

interface SidebarContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  
  drawerOpen: boolean;
  
  closeDrawer: () => void;
  
  peeking: boolean;
  
  pointerInside: boolean;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  
  cancelPeek: () => void;
  
  state: 'expanded' | 'collapsed';
  isMobile: boolean;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);


export function useSidebar(): SidebarContextValue {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error('useSidebar: меню вне SidebarProvider');
  return context;
}


export function SidebarProvider({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const isMobile = useIsMobile();
  const peek = useSidebarPeek(open, isMobile);
  
  
  
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  
  const closeDrawer = React.useCallback(() => setDrawerOpen(false), []);
  const toggle = React.useCallback(() => {
    if (isMobile) setDrawerOpen((wasOpen) => !wasOpen);
    else onOpenChange(!open);
  }, [isMobile, onOpenChange, open]);

  
  
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== SHORTCUT_KEY || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggle]);

  const value = React.useMemo<SidebarContextValue>(
    () => ({
      open,
      setOpen: onOpenChange,
      toggle,
      drawerOpen,
      closeDrawer,
      peeking: peek.peeking,
      pointerInside: peek.pointerInside,
      onPointerEnter: peek.onPointerEnter,
      onPointerLeave: peek.onPointerLeave,
      cancelPeek: peek.cancel,
      
      
      state: isMobile || open || peek.peeking ? 'expanded' : 'collapsed',
      isMobile,
    }),
    [closeDrawer, drawerOpen, isMobile, onOpenChange, open, peek, toggle],
  );

  return (
    <SidebarContext.Provider value={value}>
      <TooltipPrimitive.Provider delayDuration={0}>{children}</TooltipPrimitive.Provider>
    </SidebarContext.Provider>
  );
}


export function Sidebar({
  title,
  closeLabel,
  className,
  children,
}: {
  
  title: string;
  
  closeLabel: string;
  className?: string;
  children: React.ReactNode;
}) {
  const {
    open,
    drawerOpen,
    closeDrawer,
    peeking,
    onPointerEnter,
    onPointerLeave,
    state,
    isMobile,
  } = useSidebar();

  if (isMobile) {
    return (
      <DialogPrimitive.Root
        open={drawerOpen}
        
        onOpenChange={(next) => {
          if (!next) closeDrawer();
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            className={cn(
              'fixed inset-0 z-50 bg-overlay',
              'data-[state=open]:animate-in data-[state=open]:fade-in-0',
            )}
          />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className={cn(
              'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-surface',
              WIDTH_MOBILE,
              'data-[state=open]:animate-in data-[state=open]:slide-in-from-left',
              className,
            )}
          >
            <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={closeLabel}
                title={closeLabel}
                className="absolute top-2 right-2 z-10 size-8"
              >
                <X aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
            {children}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  }

  
  
  const overlay = peeking && !open;

  return (
    <aside
      data-state={state}
      data-peek={overlay ? '' : undefined}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className={cn(
        'group/sidebar sticky top-0 z-30 hidden h-dvh shrink-0 lg:block',
        overlay || state === 'collapsed' ? WIDTH_COLLAPSED : WIDTH_EXPANDED,
        className,
      )}
    >
      <div
        className={cn(
          'flex h-full flex-col overflow-hidden border-r border-border bg-surface',
          overlay
            ? 'absolute inset-y-0 left-0 z-40 w-[16rem] shadow-[var(--shadow-3)]'
            : 'w-full transition-[width] duration-200',
        )}
      >
        {children}
      </div>
    </aside>
  );
}


export function SidebarTrigger({ label, className }: { label: string; className?: string }) {
  const { toggle, state, drawerOpen, isMobile } = useSidebar();
  
  const expanded = isMobile ? drawerOpen : state === 'expanded';

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      aria-expanded={expanded}
      onClick={toggle}
      className={cn('size-8 shrink-0', className)}
    >
      <PanelLeft aria-hidden="true" />
    </Button>
  );
}


export function SidebarInset({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn('flex min-w-0 flex-1 flex-col', className)}>{children}</div>;
}


export function SidebarHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-1 p-2',
        
        'group-data-[state=collapsed]/sidebar:flex-col group-data-[state=collapsed]/sidebar:p-1.5',
        className,
      )}
    >
      {children}
    </div>
  );
}


export function SidebarContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('flex min-h-0 flex-1 flex-col overflow-y-auto p-2', className)}>
      {children}
    </div>
  );
}


export function SidebarFooter({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn('mt-auto flex shrink-0 flex-col gap-2 border-t border-border p-2', className)}
    >
      {children}
    </div>
  );
}


export function SidebarMenu({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <ul className={cn('flex flex-col gap-0.5', className)}>{children}</ul>;
}


export function SidebarMenuItem({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <li className={cn('list-none', className)}>{children}</li>;
}


export function SidebarMenuButton({
  asChild = false,
  isActive = false,
  tooltip,
  className,
  children,
  ...props
}: React.ComponentProps<'button'> & {
  
  asChild?: boolean;
  
  isActive?: boolean;
  
  tooltip?: string;
}) {
  const { state, isMobile, pointerInside } = useSidebar();
  const collapsed = state === 'collapsed' && !isMobile;
  const Comp = asChild ? Slot : 'button';

  const button = (
    <Comp
      className={cn(
        'relative flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[15px] font-medium transition-colors',
        isActive ? 'bg-accent-soft text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
        collapsed && 'size-8 shrink-0 justify-center p-2',
        className,
      )}
      {...(collapsed && tooltip ? { 'aria-label': tooltip } : {})}
      {...props}
    >
      {children}
    </Comp>
  );

  
  
  
  if (!collapsed || !tooltip || pointerInside) return button;

  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{button}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side="right"
          sideOffset={8}
          className="z-50 rounded-md border border-border-strong bg-surface-2 px-2 py-1 text-xs font-medium text-ink shadow-[var(--shadow-2)]"
        >
          {tooltip}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}


export function SidebarSeparator({ className }: { className?: string }) {
  const { state, isMobile } = useSidebar();
  
  if (state === 'collapsed' && !isMobile) return null;

  return (
    <SeparatorPrimitive.Root
      className={cn('h-px w-full shrink-0 bg-border', className)}
      decorative
    />
  );
}
