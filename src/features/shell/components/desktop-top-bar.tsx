import { MagnifyingGlass } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { useSidebar } from '@/components/ui/sidebar';
import { catalogHref } from '@/features/catalog/constants';
import { TopCounters } from '@/features/shell/components/top-counters';
import { ThemeSwitch } from '@/features/theme/components/theme-switch';
import { STR } from '@/ui/strings';


export function DesktopTopBar() {
  const { isMobile } = useSidebar();

  if (isMobile) return null;

  return (
    <header
      data-desktop-top-bar
      className="flex items-center justify-between gap-4 border-b border-border px-6 py-3"
    >
      <Link
        href={catalogHref('courses')}
        className="flex h-10 w-full max-w-[420px] items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 text-[15px] text-ink-3 transition-colors hover:border-border-strong hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
      >
        <MagnifyingGlass aria-hidden="true" className="size-4 shrink-0" />
        {STR.shell.searchCourses}
      </Link>
      <div className="flex shrink-0 items-center gap-3">
        <TopCounters />
        <ThemeSwitch />
      </div>
    </header>
  );
}
