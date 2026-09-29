import { useMemo, type ReactNode } from 'react';
import { APP_ROUTES } from '@/app-routes';
import { ErrorBoundary } from '@/components/error-boundary';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { navItemsOf } from '@/features/access/access';
import { useAccess } from '@/features/access/use-access';
import { useNavMetrics } from '@/features/access/use-nav-metrics';
import { useAuth } from '@/features/auth/use-auth';
import { AppSidebar } from '@/features/shell/app-sidebar';
import type { ChromeKind } from '@/features/shell/chrome';
import { useSidebarStore } from '@/features/shell/sidebar-store';
import { useDocumentTitle } from '@/features/shell/use-document-title';
import { ThemeSwitch } from '@/features/theme/theme-switch';
import { useTheme } from '@/features/theme/use-theme';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function AppShell({ chrome, children }: { chrome: ChromeKind; children: ReactNode }) {
  const { status, user } = useAuth();
  const access = useAccess();
  useTheme();
  
  useDocumentTitle();

  const open = useSidebarStore((state) => state.open);
  const setOpen = useSidebarStore((state) => state.setOpen);

  const isAuthed = status === 'authed' && user !== null;
  
  const showMenu = status !== 'guest';
  
  const navItems = useMemo(() => navItemsOf(APP_ROUTES, access.canAccess), [access.canAccess]);
  
  
  const showNav = isAuthed && access.status === 'ready';
  
  const navMetrics = useNavMetrics(showNav ? user?.id : undefined);

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <div className="flex min-h-dvh bg-bg text-ink">
        {showMenu ? <AppSidebar items={showNav ? navItems : []} metrics={navMetrics} /> : null}

        <SidebarInset>
          
          {showMenu ? (
            <div className="sticky top-0 z-40 flex items-center gap-1 border-b border-border bg-bg/80 px-2 py-1.5 backdrop-blur-md lg:hidden">
              
              <SidebarTrigger label={STR.shell.open} className="size-11" />
              <span className="text-sm font-semibold text-ink">{STR.appNameShort}</span>
            </div>
          ) : (
            
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5 sm:px-6">
              <span className="text-sm font-semibold text-ink">{STR.appNameShort}</span>
              <ThemeSwitch />
            </div>
          )}

          <main
            className={cn(
              'min-w-0 flex-1',
              chrome === 'board'
                ? 'px-3 py-3 sm:px-4 sm:py-4'
                : showMenu
                  ? 
                    'mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-5 sm:py-6 lg:px-6 lg:py-8'
                  : 
                    'flex w-full flex-col items-center justify-center px-4 py-8',
            )}
          >
            
            <ErrorBoundary compact>{children}</ErrorBoundary>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
