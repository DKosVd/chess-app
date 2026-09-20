import { Suspense } from 'react';
import { Route, Switch } from 'wouter';
import { useAppChrome } from '@/app-chrome';
import { APP_ROUTES, type AppRouteEntry } from '@/app-routes';
import { AppShell } from '@/components/app-shell';
import { PageSkeleton } from '@/components/page-skeleton';
import { RouteLoading } from '@/components/route-loading';
import { AccessGate } from '@/features/access/access-gate';
import { isRouteAllowed } from '@/features/access/access';
import { ProfileError } from '@/features/access/profile-error';
import { useAccess } from '@/features/access/use-access';
import { GuestOnly, RequireAuth } from '@/features/auth/route-guards';
import { ROUTES } from '@/routes';
import { ForbiddenPage } from '@/pages/forbidden-page';
import { NotFoundPage } from '@/pages/not-found-page';
import { STR } from '@/ui/strings';


export function App() {
  
  const chrome = useAppChrome();

  return (
    <AppShell chrome={chrome}>
      <Suspense fallback={<RouteLoading />}>
        <Switch>
          {APP_ROUTES.map((entry) => (
            <Route key={entry.path} path={entry.path}>
              {() => <RouteAccess entry={entry} />}
            </Route>
          ))}
          
          <Route path={ROUTES.forbidden}>{() => <ForbiddenPage />}</Route>
          <Route component={NotFoundPage} />
        </Switch>
      </Suspense>
    </AppShell>
  );
}


function RouteAccess({ entry }: { entry: AppRouteEntry }) {
  const access = useAccess();
  const page = <entry.Component />;

  if (entry.layout === 'guest') return <GuestOnly>{page}</GuestOnly>;

  const title = entry.nav?.label ?? STR.appName;

  if (access.status === 'loading') {
    return (
      <RequireAuth>
        <PageSkeleton />
      </RequireAuth>
    );
  }

  
  if (access.status === 'error') {
    return (
      <RequireAuth>
        <ProfileError title={title} onRetry={access.retry} />
      </RequireAuth>
    );
  }

  const denied = !isRouteAllowed(entry, access.canAccess);

  return <RequireAuth>{denied ? <AccessGate title={title} /> : page}</RequireAuth>;
}
