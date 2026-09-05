import { lazy, Suspense } from 'react';
import { Route, Switch } from 'wouter';
import { AppShell } from '@/components/app-shell';
import { RouteLoading } from '@/components/route-loading';
import { GuestOnly, RequireAuth } from '@/features/auth/route-guards';
import { NotFoundPage } from '@/pages/not-found-page';





const HomePage = lazy(() => import('@/pages/home-page').then((m) => ({ default: m.HomePage })));
const LoginPage = lazy(() => import('@/pages/login-page').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('@/pages/register-page').then((m) => ({ default: m.RegisterPage })),
);
const OnboardingPage = lazy(() =>
  import('@/pages/onboarding-page').then((m) => ({ default: m.OnboardingPage })),
);

export function App() {
  return (
    <AppShell>
      <Suspense fallback={<RouteLoading />}>
        <Switch>
          <Route path="/login">
            {() => (
              <GuestOnly>
                <LoginPage />
              </GuestOnly>
            )}
          </Route>
          <Route path="/register">
            {() => (
              <GuestOnly>
                <RegisterPage />
              </GuestOnly>
            )}
          </Route>
          <Route path="/onboarding/free">
            {() => (
              <RequireAuth>
                <OnboardingPage />
              </RequireAuth>
            )}
          </Route>
          <Route path="/">
            {() => (
              <RequireAuth>
                <HomePage />
              </RequireAuth>
            )}
          </Route>
          <Route component={NotFoundPage} />
        </Switch>
      </Suspense>
    </AppShell>
  );
}
