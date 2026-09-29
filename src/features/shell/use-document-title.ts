import { useEffect } from 'react';
import { matchRoute, useLocation, useRouter } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function fallbackTitle(location: string): string {
  if (location === ROUTES.forbidden) return STR.forbidden.title;
  if (location === ROUTES.login) return STR.auth.loginTitle;
  if (location === ROUTES.register) return STR.auth.registerTitle;
  return STR.notFound.title;
}


export function useDocumentTitle(): void {
  const [location] = useLocation();
  const { parser } = useRouter();

  useEffect(() => {
    const entry = APP_ROUTES.find((item) => matchRoute(parser, item.path, location)[0]);
    const title = entry?.nav?.label ?? entry?.title ?? fallbackTitle(location);
    document.title = `${title} — ${STR.appName}`;
  }, [location, parser]);
}
