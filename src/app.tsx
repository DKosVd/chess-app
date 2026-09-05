import { Route, Switch } from 'wouter';

import { AppHeaderStub, AppShell } from './components/app-shell';
import { s } from './ui/strings';

import './app.css';


function HomePlaceholder() {
  return (
    <AppShell header={<AppHeaderStub />}>
      <div className="home-placeholder fade-in">
        <div className="home-placeholder__icon">♞</div>
        <h1>{s.appName}</h1>
        <p className="text-tertiary">{s.placeholder.inProgress}</p>
      </div>
    </AppShell>
  );
}

export function App() {
  return (
    <Switch>
      <Route path="/" component={HomePlaceholder} />
      <Route>404</Route>
    </Switch>
  );
}
