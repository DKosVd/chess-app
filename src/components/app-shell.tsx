import type { ReactNode } from 'react';

import { s } from '../ui/strings';

import './app-shell.css';

type AppShellProps = {
  header?: ReactNode;
  children: ReactNode;
};


export function AppShell({ header, children }: AppShellProps) {
  return (
    <div className="app-frame">
      {header}
      <main className="app-main">{children}</main>
    </div>
  );
}


export function AppHeaderStub() {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <span className="app-header__logo" aria-hidden="true">
          ♞
        </span>
        <span className="app-header__title">{s.appName}</span>
      </div>
    </header>
  );
}
