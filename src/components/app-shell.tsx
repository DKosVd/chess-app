import { useMemo, type ReactNode } from 'react';
import { Link } from 'wouter';
import { LogOut } from 'lucide-react';
import { APP_ROUTES } from '@/app-routes';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { navItemsOf } from '@/features/access/access';
import { AppNav } from '@/features/access/app-nav';
import { useAccess } from '@/features/access/use-access';
import { useNavMetrics } from '@/features/access/use-nav-metrics';
import { useAuth } from '@/features/auth/use-auth';
import { ThemeSwitch } from '@/features/theme/theme-switch';
import { useTheme } from '@/features/theme/use-theme';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function ShellFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-6">
        <p className="text-xs text-ink-3">{STR.appNameShort}</p>
        <p className="text-xs text-ink-3">{STR.shell.footer}</p>
      </div>
    </footer>
  );
}


function UserAvatar({ name, className }: { name: string; className?: string }) {
  const initial = name.trim().charAt(0).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft',
        'text-xs font-semibold text-accent',
        className,
      )}
    >
      {initial}
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { status, user, logout } = useAuth();
  const access = useAccess();
  useTheme();
  const isAuthed = status === 'authed' && user !== null;
  
  const navItems = useMemo(() => navItemsOf(APP_ROUTES, access.canAccess), [access.canAccess]);
  
  
  const showNav = isAuthed && access.status === 'ready';
  
  const navMetrics = useNavMetrics(showNav ? user?.id : undefined);
  const displayName = user?.displayName ?? user?.email ?? '';

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href={ROUTES.home}
            className="rounded-md text-[15px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:text-ink-2"
          >
            {STR.appNameShort}
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeSwitch />

            {isAuthed ? (
              <>
                <div className="flex items-center gap-2">
                  <UserAvatar name={displayName} />
                  <span className="hidden max-w-[10rem] truncate text-sm font-medium sm:inline">
                    {displayName}
                  </span>
                </div>
                
                {access.plan.tier ? (
                  <Link
                    href={ROUTES.billing}
                    aria-label={`${STR.auth.tierAria}: ${access.plan.tier}`}
                    className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-ink-2 uppercase transition-colors hover:border-border-strong hover:text-ink"
                  >
                    {access.plan.tier}
                  </Link>
                ) : (
                  <Skeleton className="h-5 w-11 rounded-full" />
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  aria-label={STR.nav.logout}
                  title={STR.nav.logout}
                >
                  <LogOut aria-hidden="true" />
                </Button>
              </>
            ) : (
              <>
                <Link
                  href={ROUTES.login}
                  className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
                >
                  {STR.nav.login}
                </Link>
                <Link
                  href={ROUTES.register}
                  className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
                >
                  {STR.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      
      {showNav ? (
        <div className="border-b border-border md:hidden">
          <div className="mx-auto w-full max-w-[1400px]">
            <AppNav
              items={navItems}
              metrics={navMetrics}
              compact
              className="w-full gap-1 overflow-x-auto px-4 py-1.5 sm:px-6"
            />
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-[1400px] flex-1 items-start gap-8 px-4 py-6 sm:px-6 sm:py-8">
        {showNav ? (
          <aside className="sticky top-[4.5rem] hidden w-[13.5rem] shrink-0 md:block">
            <AppNav items={navItems} metrics={navMetrics} className="flex-col gap-0.5" />
          </aside>
        ) : null}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <ShellFooter />
    </div>
  );
}
