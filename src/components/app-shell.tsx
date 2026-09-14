import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { AppNav } from '@/features/access/app-nav';
import { useAuth } from '@/features/auth/use-auth';
import { useTier } from '@/features/profile/use-profile';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="grid h-5 w-5 shrink-0 grid-cols-2 overflow-hidden rounded-[3px] ring-1 ring-border-strong"
    >
      <span className="bg-surface-3" />
      <span className="bg-background" />
      <span className="bg-background" />
      <span className="bg-surface-3" />
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { status, user, logout } = useAuth();
  const tier = useTier();
  const isAuthed = status === 'authed' && user !== null;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-ink">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href={ROUTES.home}
            aria-label={STR.shell.mark}
            className="flex items-center gap-2.5 rounded-md"
          >
            <BrandMark />
            <span className="text-sm font-semibold tracking-tight">{STR.appNameShort}</span>
          </Link>

          <nav
            className="flex items-center gap-1.5"
            aria-label={isAuthed ? STR.auth.accountAria : STR.nav.mainAria}
          >
            {isAuthed ? (
              <>
                <div
                  aria-label={STR.auth.accountAria}
                  className="flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5"
                >
                  <span className="max-w-44 truncate text-sm font-medium">
                    {user!.displayName ?? user!.email}
                  </span>
                  
                  <Link
                    href={ROUTES.billing}
                    aria-label={`${STR.auth.tierAria}: ${tier}`}
                    title={STR.nav.billing}
                    className="rounded-sm bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-ink-muted uppercase transition-colors hover:bg-surface-3 hover:text-ink"
                  >
                    {tier}
                  </Link>
                </div>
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
          </nav>
        </div>
      </header>

      
      {isAuthed && (
        <div className="border-b border-border md:hidden">
          <div className="mx-auto w-full max-w-6xl">
            <AppNav className="w-full gap-1 overflow-x-auto px-4 py-1.5 sm:px-6" />
          </div>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-6xl flex-1 items-start gap-8 px-4 py-8 sm:px-6 sm:py-10">
        
        {isAuthed && (
          <aside className="sticky top-20 hidden w-56 shrink-0 md:block">
            <AppNav className="flex-col gap-1" />
          </aside>
        )}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <footer className="border-t border-border">
        <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
          <p className="text-xs text-ink-faint">{STR.shell.footer}</p>
        </div>
      </footer>
    </div>
  );
}
