import { lazy, Suspense } from 'react';
import { Route, Switch } from 'wouter';
import { AppShell } from '@/components/app-shell';
import { RouteLoading } from '@/components/route-loading';
import { GuestOnly, RequireAuth } from '@/features/auth/route-guards';
import { NotFoundPage } from '@/pages/not-found-page';
import { ROUTES } from '@/routes';





const HomePage = lazy(() => import('@/pages/home-page').then((m) => ({ default: m.HomePage })));
const LoginPage = lazy(() => import('@/pages/login-page').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('@/pages/register-page').then((m) => ({ default: m.RegisterPage })),
);
const OnboardingPage = lazy(() =>
  import('@/pages/onboarding-page').then((m) => ({ default: m.OnboardingPage })),
);
const TrainingRoomPage = lazy(() =>
  import('@/pages/training-room-page').then((m) => ({ default: m.TrainingRoomPage })),
);
const AnalysisPage = lazy(() =>
  import('@/pages/analysis-page').then((m) => ({ default: m.AnalysisPage })),
);
const ReviewPage = lazy(() =>
  import('@/pages/review-page').then((m) => ({ default: m.ReviewPage })),
);
const ReviewPositionPage = lazy(() =>
  import('@/pages/review-position-page').then((m) => ({ default: m.ReviewPositionPage })),
);
const ChallengePage = lazy(() =>
  import('@/pages/challenge-page').then((m) => ({ default: m.ChallengePage })),
);
const BillingPage = lazy(() =>
  import('@/pages/billing-page').then((m) => ({ default: m.BillingPage })),
);
const SettingsPage = lazy(() =>
  import('@/pages/settings-page').then((m) => ({ default: m.SettingsPage })),
);
const CatalogPage = lazy(() =>
  import('@/pages/catalog-page').then((m) => ({ default: m.CatalogPage })),
);
const CoursePage = lazy(() =>
  import('@/pages/course-page').then((m) => ({ default: m.CoursePage })),
);
const StatsPage = lazy(() => import('@/pages/stats-page').then((m) => ({ default: m.StatsPage })));
const DrillKindPage = lazy(() =>
  import('@/pages/drill-kind-page').then((m) => ({ default: m.DrillKindPage })),
);
const DrillRunPage = lazy(() =>
  import('@/pages/drill-run-page').then((m) => ({ default: m.DrillRunPage })),
);

export function App() {
  return (
    <AppShell>
      <Suspense fallback={<RouteLoading />}>
        <Switch>
          <Route path={ROUTES.login}>
            {() => (
              <GuestOnly>
                <LoginPage />
              </GuestOnly>
            )}
          </Route>
          <Route path={ROUTES.register}>
            {() => (
              <GuestOnly>
                <RegisterPage />
              </GuestOnly>
            )}
          </Route>
          <Route path={ROUTES.onboardingFree}>
            {() => (
              <RequireAuth>
                <OnboardingPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.trainingRoom}>
            {() => (
              <RequireAuth>
                <TrainingRoomPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.analysis}>
            {() => (
              <RequireAuth>
                <AnalysisPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.home}>
            {() => (
              <RequireAuth>
                <HomePage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.review}>
            {() => (
              <RequireAuth>
                <ReviewPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.reviewPosition}>
            {() => (
              <RequireAuth>
                <ReviewPositionPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.challenge}>
            {() => (
              <RequireAuth>
                <ChallengePage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.billing}>
            {() => (
              <RequireAuth>
                <BillingPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.settings}>
            {() => (
              <RequireAuth>
                <SettingsPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.catalog}>
            {() => (
              <RequireAuth>
                <CatalogPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.course}>
            {() => (
              <RequireAuth>
                <CoursePage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.stats}>
            {() => (
              <RequireAuth>
                <StatsPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.drillKind}>
            {() => (
              <RequireAuth>
                <DrillKindPage />
              </RequireAuth>
            )}
          </Route>
          <Route path={ROUTES.drillRun}>
            {() => (
              <RequireAuth>
                <DrillRunPage />
              </RequireAuth>
            )}
          </Route>
          <Route component={NotFoundPage} />
        </Switch>
      </Suspense>
    </AppShell>
  );
}
