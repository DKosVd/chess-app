import { Route, Switch } from 'wouter';
import { AppShell } from '@/components/app-shell';
import { HomePage } from '@/pages/home-page';
import { LoginPage } from '@/pages/login-page';
import { RegisterPage } from '@/pages/register-page';
import { OnboardingPage } from '@/pages/onboarding-page';
import { NotFoundPage } from '@/pages/not-found-page';

export function App() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/register" component={RegisterPage} />
        <Route path="/onboarding/free" component={OnboardingPage} />
        <Route component={NotFoundPage} />
      </Switch>
    </AppShell>
  );
}
