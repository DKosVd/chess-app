import { Suspense } from 'react';
import { IconContext } from '@phosphor-icons/react';
import { Route, Switch } from 'wouter';
import { useAppChrome, useAppSidebarNav } from '@/app-chrome';
import { APP_ROUTES, type AppRouteEntry } from '@/app-routes';
import { AppShell } from '@/components/app-shell';
import { ICON_WEIGHT } from '@/constants';
import { AreaLoader } from '@/components/ui/loader';
import { ProfileError } from '@/features/access/components/profile-error';
import { useAccess } from '@/features/access/hooks/use-access';
import { GuestOnly, RequireAuth } from '@/features/auth/components/route-guards';
import { CourseNavSection } from '@/features/catalog/components/course-nav';
import { ROUTES } from '@/routes';
import { ForbiddenPage } from '@/pages/forbidden-page';
import { NotFoundPage } from '@/pages/not-found-page';
import { STR } from '@/ui/strings';


export function App() {
  
  const chrome = useAppChrome();
  
  const sidebarNav = useAppSidebarNav();
  return (
    
    
    
    <IconContext.Provider value={{ weight: ICON_WEIGHT }}>
      <AppShell
        chrome={chrome}
        sidebarSection={sidebarNav === 'course' ? <CourseNavSection /> : null}
      >
        <Suspense fallback={<AreaLoader />}>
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
    </IconContext.Provider>
  );
}


function RouteAccess({ entry }: { entry: AppRouteEntry }) {
  const access = useAccess();
  const page = <entry.Component />;

  if (entry.layout === 'guest') return <GuestOnly>{page}</GuestOnly>;

  
  if (entry.layout === 'public') return page;

  
  const title = entry.nav?.label ?? entry.title ?? STR.appName;

  if (access.status === 'loading') {
    return (
      <RequireAuth>
        <AreaLoader />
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

  return <RequireAuth>{page}</RequireAuth>;
}
