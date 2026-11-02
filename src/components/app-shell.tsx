import { useMemo, type ReactNode } from 'react';
import { Link } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import { ErrorBoundary } from '@/components/error-boundary';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { navItemsOf } from '@/features/access/utils/access';
import { PaidGateDialog } from '@/features/access/components/paid-gate-dialog';
import { useAccess } from '@/features/access/hooks/use-access';
import { useNavMetrics } from '@/features/access/hooks/use-nav-metrics';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { AppSidebar } from '@/features/shell/components/app-sidebar';
import { TopBar } from '@/features/shell/components/top-bar';
import type { ChromeKind } from '@/features/shell/utils/chrome';
import { MobileTabBar } from '@/features/shell/components/mobile-tab-bar';
import { useNarrowChrome } from '@/features/shell/hooks/use-narrow-chrome';
import { useSidebarOpen } from '@/features/shell/hooks/use-sidebar-open';
import { useDocumentTitle } from '@/features/shell/hooks/use-document-title';
import { OfflineNotice } from '@/features/pwa/components/offline-notice';
import { ThemeSwitch } from '@/features/theme/components/theme-switch';
import { useTheme } from '@/features/theme/hooks/use-theme';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function AppShell({
  chrome,
  sidebarSection,
  children,
}: {
  chrome: ChromeKind;
  
  sidebarSection?: ReactNode;
  children: ReactNode;
}) {
  const { status, user } = useAuth();
  const access = useAccess();
  useTheme();
  
  useDocumentTitle();

  
  const { open, setOpen } = useSidebarOpen();
  
  const narrow = useNarrowChrome();

  const isAuthed = status === 'authed' && user !== null;
  
  const showMenu = status !== 'guest';
  
  
  const navItems = useMemo(() => navItemsOf(APP_ROUTES), []);
  
  
  const showNav = isAuthed && access.status === 'ready';
  
  
  const navMetrics = useNavMetrics(showNav && !sidebarSection ? user?.id : undefined);

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <div className={cn('flex min-h-dvh bg-bg text-ink', showMenu && 'pad-nav-bar lg:pb-0')}>
        {showMenu ? (
          <AppSidebar
            items={showNav ? navItems : []}
            metrics={navMetrics}
            section={sidebarSection}
          />
        ) : null}

        <SidebarInset>
          
          <OfflineNotice />
          
          {showMenu && !narrow ? <TopBar /> : null}
          
          {showMenu && narrow ? (
            <div className="sticky top-0 z-40 flex h-[var(--top-bar-h)] items-center border-b border-border bg-bg/80 px-3 backdrop-blur-md">
              <Link
                href={ROUTES.home}
                className="rounded-md text-sm font-semibold text-ink transition-colors hover:text-ink-2"
              >
                {STR.appNameShort}
              </Link>
            </div>
          ) : (
            
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5 sm:px-6">
              <Link
                href={ROUTES.home}
                className="rounded-md text-sm font-semibold text-ink transition-colors hover:text-ink-2"
              >
                {STR.appNameShort}
              </Link>
              <ThemeSwitch />
            </div>
          )}

          <main
            className={cn(
              'relative min-w-0 flex-1',
              chrome === 'board'
                ? 
                  'px-2.5 py-3 sm:px-3 sm:py-4'
                : showMenu
                  ? 
                    'mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-5 sm:py-6 lg:px-6 lg:py-8'
                  : 
                    'flex w-full flex-col items-center justify-center px-4 py-8',
            )}
          >
            
            <ErrorBoundary compact>{children}</ErrorBoundary>

            
            <PaidGateDialog />
          </main>

          
          {showMenu ? <MobileTabBar metrics={navMetrics} /> : null}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
