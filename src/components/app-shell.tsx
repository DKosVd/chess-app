import { useMemo, type ReactNode } from 'react';
import { Link } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import { BrandMark } from '@/components/brand-mark';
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
    <footer className="mt-auto border-t-2 border-rule-strong">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
        <p className="plate text-[0.6875rem] font-bold text-ink-3">{STR.appNameShort}</p>
        <p className="book text-[0.8125rem] text-ink-2">{STR.shell.footer}</p>
      </div>
    </footer>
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

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b-2 border-rule-strong bg-paper">
        <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href={ROUTES.home}
            aria-label={STR.shell.mark}
            className="flex items-center gap-2 text-ink"
          >
            <BrandMark />
            <span className="plate text-[0.8125rem] font-bold">{STR.appNameShort}</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeSwitch />
            {isAuthed ? (
              <>
                <span className="hidden max-w-40 truncate text-[0.9375rem] font-bold sm:inline">
                  {user!.displayName ?? user!.email}
                </span>
                
                {access.plan.tier ? (
                  <Link
                    href={ROUTES.billing}
                    aria-label={`${STR.auth.tierAria}: ${access.plan.tier}`}
                    title={STR.nav.billing}
                    className="plate bg-field px-1.5 py-0.5 text-[0.6875rem] font-bold text-on-field transition-colors hover:bg-field-2"
                  >
                    {access.plan.tier}
                  </Link>
                ) : (
                  <Skeleton className="h-4 w-9" />
                )}
                <Button variant="ghost" size="sm" onClick={logout}>
                  {STR.nav.logout}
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

      
      {showNav && (
        <div className="border-b border-rule md:hidden">
          <div className="mx-auto w-full max-w-6xl">
            <AppNav
              items={navItems}
              metrics={navMetrics}
              className="w-full gap-2 overflow-x-auto px-4 sm:px-6"
            />
          </div>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-6xl flex-1 items-start gap-8 px-4 py-6 sm:px-6 sm:py-8">
        
        {showNav && (
          <aside className="sticky top-16 hidden w-52 shrink-0 md:block">
            <p className="plate border-b-2 border-rule-strong pb-1 text-[0.6875rem] font-bold text-ink-3">
              {STR.shell.contents}
            </p>
            <AppNav items={navItems} metrics={navMetrics} className="flex-col" />
          </aside>
        )}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <ShellFooter />
    </div>
  );
}
