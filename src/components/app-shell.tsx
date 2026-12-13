import { useMemo, type ReactNode } from 'react';
import { Link } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import { ErrorBoundary } from '@/components/error-boundary';
import { GamificationToaster } from '@/features/gamification/components/gamification-toaster';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { navItemsOf } from '@/features/access/utils/access';
import { PaidGateDialog } from '@/features/access/components/paid-gate-dialog';
import { useAccess } from '@/features/access/hooks/use-access';
import { useNavMetrics } from '@/features/access/hooks/use-nav-metrics';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { AppSidebar } from '@/features/shell/components/app-sidebar';
import { ScrollToTopButton } from '@/features/shell/components/scroll-to-top-button';
import type { ChromeKind } from '@/features/shell/utils/chrome';
import { MobileTabBar } from '@/features/shell/components/mobile-tab-bar';
import { MobileTopBar } from '@/features/shell/components/mobile-top-bar';
import { DesktopTopBar } from '@/features/shell/components/desktop-top-bar';
import { BrandWordmark } from '@/features/shell/components/brand-wordmark';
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
  const isAuthed = status === 'authed' && user !== null;
  
  const showMenu = status !== 'guest';
  
  
  const navItems = useMemo(() => navItemsOf(APP_ROUTES), []);
  
  
  const showNav = isAuthed && access.status === 'ready';
  
  const immersive = chrome === 'board';
  
  const showShell = showMenu && !immersive;
  
  
  const navMetrics = useNavMetrics(showShell && showNav && !sidebarSection ? user?.id : undefined);

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <div className={cn('flex min-h-dvh bg-bg text-ink', showShell && 'pad-nav-bar lg:pb-0')}>
        
        {showShell ? (
          <a
            href="#main"
            className="sr-only rounded-md bg-surface px-3 py-2 text-sm font-semibold text-ink shadow-[var(--shadow-2)] focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
          >
            {STR.shell.skipToContent}
          </a>
        ) : null}
        {showShell ? (
          <AppSidebar
            items={showNav ? navItems : []}
            metrics={navMetrics}
            section={sidebarSection}
          />
        ) : null}

        <SidebarInset>
          
          {showShell ? <MobileTopBar /> : null}
          {showShell ? <DesktopTopBar /> : null}

          
          <OfflineNotice />
          
          
          {showMenu ? null : (
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5 sm:px-6">
              <Link
                href={ROUTES.home}
                className="rounded-md transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
              >
                <BrandWordmark />
                
                <span className="sr-only">{STR.appNameShort}</span>
              </Link>
              <ThemeSwitch />
            </div>
          )}

          <main
            id="main"
            tabIndex={-1}
            className={cn(
              'relative min-w-0 flex-1',
              chrome !== 'default'
                ? 
                  
                  'px-2.5 py-3 sm:px-8 sm:py-4 lg:px-16 2xl:px-24'
                : showMenu
                  ? 
                    'mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-5 sm:py-6 lg:px-6 lg:py-8'
                  : 
                    'flex w-full flex-col items-center justify-center px-4 py-8',
            )}
          >
            
            <ErrorBoundary compact>{children}</ErrorBoundary>

            
            <PaidGateDialog />
            <GamificationToaster />
            <ScrollToTopButton />
          </main>

          
          {showShell ? <MobileTabBar metrics={navMetrics} /> : null}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
