import { List } from '@phosphor-icons/react';
import { useSidebar } from '@/components/ui/sidebar';
import { MobileTopCounters } from '@/features/shell/components/mobile-top-counters';
import { STR } from '@/ui/strings';




function MobileTopBarMenuButton() {
  const { drawerOpen, toggle } = useSidebar();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={STR.shell.menu}
      aria-haspopup="dialog"
      aria-expanded={drawerOpen}
      className="hit-target grid size-11 place-items-center rounded-md text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
    >
      <List aria-hidden="true" className="size-5" />
    </button>
  );
}


export function MobileTopBar() {
  const { isMobile } = useSidebar();

  if (!isMobile) return null;

  return (
    <header
      data-mobile-top-bar
      className="sticky top-0 z-30 flex min-h-[var(--top-bar-h)] items-center justify-between gap-2 border-b border-border bg-bg/95 px-3 py-2 backdrop-blur lg:hidden"
    >
      <MobileTopCounters />
      <MobileTopBarMenuButton />
    </header>
  );
}
