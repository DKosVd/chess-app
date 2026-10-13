import { useMemo } from 'react';
import { matchRoute, useLocation, useRouter } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import { chromeOf, type ChromeKind } from '@/features/shell/utils/chrome';
import { menuDefaultOf } from '@/features/shell/utils/sidebar-default';
import { sidebarNavOf, type SidebarNavKind } from '@/features/shell/utils/sidebar-nav';




export function useAppChrome(): ChromeKind {
  const [location] = useLocation();
  const { parser } = useRouter();

  return useMemo(
    () => chromeOf(APP_ROUTES, (pattern) => matchRoute(parser, pattern, location)[0]),
    [location, parser],
  );
}


export function useAppSidebarNav(): SidebarNavKind | null {
  const [location] = useLocation();
  const { parser } = useRouter();

  return useMemo(
    () => sidebarNavOf(APP_ROUTES, (pattern) => matchRoute(parser, pattern, location)[0]),
    [location, parser],
  );
}


export function useAppMenuDefault(): boolean | null {
  const [location] = useLocation();
  const { parser } = useRouter();

  return useMemo(
    () => menuDefaultOf(APP_ROUTES, (pattern) => matchRoute(parser, pattern, location)[0]),
    [location, parser],
  );
}
