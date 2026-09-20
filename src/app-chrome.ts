import { useMemo } from 'react';
import { matchRoute, useLocation, useRouter } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import { chromeOf, type ChromeKind } from '@/features/shell/chrome';


export function useAppChrome(): ChromeKind {
  const [location] = useLocation();
  const { parser } = useRouter();

  return useMemo(
    () => chromeOf(APP_ROUTES, (pattern) => matchRoute(parser, pattern, location)[0]),
    [location, parser],
  );
}
