import { useMemo, type ReactNode } from 'react';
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
import { LegalFooter } from '@/features/legal/components/legal-footer';
import { CookieBanner } from '@/features/cookie-consent/components/cookie-banner';
import { CookieSettingsButton } from '@/features/cookie-consent/components/cookie-settings-button';
import { useAnalyticsConsent } from '@/features/cookie-consent/hooks/use-analytics-consent';
import { MobileTabBar } from '@/features/shell/components/mobile-tab-bar';
import { MobileTopBar } from '@/features/shell/components/mobile-top-bar';
import { DesktopTopBar } from '@/features/shell/components/desktop-top-bar';
import { useSidebarOpen } from '@/features/shell/hooks/use-sidebar-open';
import { PageGlow } from '@/features/shell/components/page-glow';
import { useDocumentTitle } from '@/features/shell/hooks/use-document-title';
import { useDocumentMeta } from '@/features/shell/hooks/use-document-meta';
import { OfflineNotice } from '@/features/pwa/components/offline-notice';
import { AuthBackdrop } from '@/features/auth/components/auth-backdrop';
import { ThemeSwitch } from '@/features/theme/components/theme-switch';
import { useTheme } from '@/features/theme/hooks/use-theme';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';



function GuestWindow({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 flex w-full max-w-[470px] flex-col gap-4">
      <ErrorBoundary compact>{children}</ErrorBoundary>
    </div>
  );
}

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
  
  
  useAnalyticsConsent();
  
  useDocumentTitle();
  
  useDocumentMeta();

  
  const { open, setOpen } = useSidebarOpen();
  const isAuthed = status === 'authed' && user !== null;
  
  const showMenu = status !== 'guest';
  
  
  
  const guestLayout = status === 'guest' && chrome !== 'doc';
  
  
  const showLegalFooter = chrome === 'default' || chrome === 'doc';
  
  
  const navItems = useMemo(() => navItemsOf(APP_ROUTES), []);
  
  
  const showNav = isAuthed && access.status === 'ready';
  
  const immersive = chrome === 'board';
  
  const showShell = showMenu && !immersive;
  
  
  const navMetrics = useNavMetrics(showShell && showNav && !sidebarSection ? user?.id : undefined);

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      
      <div
        className={cn(
          'relative isolate flex min-h-dvh bg-bg text-ink',
          showShell && 'pad-nav-bar lg:pb-0',
        )}
      >
        {guestLayout ? null : <PageGlow />}
        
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
          
          <main
            id="main"
            tabIndex={-1}
            className={cn(
              'relative min-w-0 flex-1',
              guestLayout
                ? 
                  'flex min-h-dvh w-full flex-col items-center px-4 pt-16 pb-40 sm:pt-8 lg:items-end lg:justify-center lg:px-0 lg:pt-0 lg:pb-0 lg:pr-[11%]'
                : chrome === 'board' || chrome === 'board-nav'
                  ? 
                    
                    'px-2.5 py-3 sm:px-8 sm:py-4 lg:px-16 2xl:px-24'
                  : 
                    'mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-5 sm:py-6 lg:px-6 lg:py-8',
              
              
              status === 'guest' && chrome === 'doc' && 'pt-16 sm:pt-8',
            )}
          >
            
            {guestLayout ? <AuthBackdrop /> : null}
            {guestLayout ? <GuestWindow>{children}</GuestWindow> : null}
            
            {guestLayout ? (
              
              <div className="relative z-10 mt-2 flex w-full max-w-[470px] justify-center rounded-xl bg-bg/85 px-4 py-2">
                <LegalFooter className="justify-center">
                  <CookieSettingsButton />
                </LegalFooter>
              </div>
            ) : null}

            
            {guestLayout ? null : <ErrorBoundary compact>{children}</ErrorBoundary>}
            {!guestLayout && showLegalFooter ? (
              <LegalFooter className="mt-10 max-w-3xl border-t border-border pt-4">
                <CookieSettingsButton />
              </LegalFooter>
            ) : null}

            
            {guestLayout || (status === 'guest' && chrome === 'doc') ? (
              <div className="absolute top-3 right-3 z-20 sm:top-5 sm:right-5">
                <ThemeSwitch />
              </div>
            ) : null}

            
            <PaidGateDialog />
            
            <CookieBanner />
            <GamificationToaster />
            <ScrollToTopButton />
          </main>

          
          {showShell ? <MobileTabBar metrics={navMetrics} /> : null}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
