import { ArrowUp } from '@phosphor-icons/react';
import { useScrollToTop } from '@/features/shell/hooks/use-scroll-to-top';
import { STR } from '@/ui/strings';


export function ScrollToTopButton() {
  const { visible, scrollToTop } = useScrollToTop();

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label={STR.common.scrollToTop}
      onClick={scrollToTop}
      className="fixed right-4 bottom-[calc(var(--nav-bar-h)+env(safe-area-inset-bottom,0px)+0.75rem)] z-40 grid size-11 place-items-center rounded-full border border-border bg-surface text-ink shadow-[var(--shadow-2)] transition-[background-color,transform] hover:bg-surface-2 active:scale-95 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none lg:right-6 lg:bottom-6"
    >
      <ArrowUp aria-hidden="true" weight="bold" className="size-5" />
    </button>
  );
}
