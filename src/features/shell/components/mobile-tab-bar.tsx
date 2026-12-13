import { Barbell, ClipboardText, GridNine, House, UserCircle } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Link } from 'wouter';
import type { NavMetrics } from '@/features/access/constants';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { accountLabel } from '@/features/profile/utils/account-label';
import { UserAvatar } from '@/features/profile/components/user-avatar';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { useSidebar } from '@/components/ui/sidebar';
import { useMobileTabBar } from '@/features/shell/hooks/use-mobile-tab-bar';




const MOBILE_TAB_BAR_CLASS =
  'fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pad-safe-x pad-safe-bottom lg:hidden';


const MOBILE_TAB_PENDING_ID = 'mobile-tab-pending';


function tabClass(active: boolean): string {
  return cn(
    'relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-md px-1 py-1 text-xs font-medium transition-colors',
    active
      ? 'bg-accent-soft text-ink [&_svg]:text-accent-text'
      : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
  );
}


function TabIcon({ pending, children }: { pending?: boolean; children: ReactNode }) {
  return (
    <span className="relative flex items-center justify-center">
      {children}
      
      {pending ? (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-1 size-1.5 rounded-full bg-live"
        />
      ) : null}
    </span>
  );
}


function TabLink({
  href,
  label,
  active,
  pending,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  pending?: boolean;
  children: ReactNode;
}) {
  return (
    <li className="flex min-w-0 flex-1">
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        aria-describedby={pending ? MOBILE_TAB_PENDING_ID : undefined}
        className={tabClass(active)}
      >
        <TabIcon pending={pending}>{children}</TabIcon>
        <span className="max-w-full truncate">{label}</span>
      </Link>
    </li>
  );
}


function MobileTabBarBody({ metrics }: { metrics?: NavMetrics }) {
  const { active, pending } = useMobileTabBar(metrics);
  const { user } = useAuth();
  const account = accountLabel(user);

  return (
    <>
      <ul className="flex min-h-[var(--nav-bar-h)] items-stretch gap-1">
        <TabLink href={ROUTES.home} label={STR.nav.home} active={active === 'home'}>
          <House aria-hidden="true" className="size-5" />
        </TabLink>

        <TabLink
          href={ROUTES.trainingRoom}
          label={STR.nav.trainingRoom}
          active={active === 'training'}
        >
          <Barbell aria-hidden="true" className="size-5" />
        </TabLink>

        <TabLink href={ROUTES.catalog} label={STR.nav.catalog} active={active === 'catalog'}>
          <GridNine aria-hidden="true" className="size-5" />
        </TabLink>

        <TabLink
          href={ROUTES.tasks}
          label={STR.nav.tasks}
          active={active === 'tasks'}
          pending={pending}
        >
          <ClipboardText aria-hidden="true" className="size-5" />
        </TabLink>

        
        <TabLink href={ROUTES.profile} label={STR.shell.profile} active={active === 'profile'}>
          {account.name ? (
            <UserAvatar name={account.name} className="size-5" />
          ) : (
            <UserCircle aria-hidden="true" className="size-5" />
          )}
        </TabLink>
      </ul>
      {pending ? (
        <span id={MOBILE_TAB_PENDING_ID} className="sr-only">
          {STR.shell.menuPending}
        </span>
      ) : null}
    </>
  );
}


export function MobileTabBar({ metrics }: { metrics?: NavMetrics }) {
  const { isMobile } = useSidebar();

  if (!isMobile) return null;

  return (
    <nav aria-label={STR.nav.mainAria} className={MOBILE_TAB_BAR_CLASS}>
      <MobileTabBarBody metrics={metrics} />
    </nav>
  );
}
