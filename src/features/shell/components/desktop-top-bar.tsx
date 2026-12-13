import { Link } from 'wouter';
import { useSidebar } from '@/components/ui/sidebar';
import { catalogHref } from '@/features/catalog/constants';
import { TopCounters } from '@/features/shell/components/top-counters';
import { TopSearchIcon } from '@/features/shell/components/top-bar-icons';
import { TopThemeToggle } from '@/features/theme/components/top-theme-toggle';
import { STR } from '@/ui/strings';


export function DesktopTopBar() {
  const { isMobile } = useSidebar();

  if (isMobile) return null;

  return (
    <header
      data-desktop-top-bar
      className="flex h-[70px] shrink-0 items-center justify-between gap-6 bg-surface pl-5 pr-[30px]"
    >
      <Link
        href={catalogHref('courses')}
        aria-label={STR.shell.searchCourses}
        className="flex h-10 w-[450px] max-w-[45%] items-center gap-2.5 rounded-lg bg-surface-2 px-3.5 text-[18px] font-medium text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
      >
        <TopSearchIcon aria-hidden="true" className="size-6 shrink-0" />
        {STR.shell.searchCourses}
      </Link>
      <div className="flex shrink-0 items-center gap-[45px]">
        <TopCounters />
        <TopThemeToggle />
      </div>
    </header>
  );
}
