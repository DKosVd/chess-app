import type { ReactNode } from 'react';
import { Redirect, useLocation, useSearch } from 'wouter';
import { AreaLoader } from '@/components/ui/loader';
import { useAuthStatus } from '@/features/auth/hooks/use-auth';
import { loginHrefWithReturnTo, safeReturnTo } from '@/features/auth/utils/return-to';
import { ROUTES } from '@/routes';


export function RequireAuth({ children }: { children: ReactNode }) {
  
  const status = useAuthStatus();
  const [path] = useLocation();
  const search = useSearch();
  if (status === 'loading') return <AreaLoader />;
  if (status === 'guest') {
    return <Redirect to={loginHrefWithReturnTo(path, search)} replace />;
  }
  return <>{children}</>;
}


export function GuestOnly({ children }: { children: ReactNode }) {
  const status = useAuthStatus();
  const search = useSearch();
  if (status === 'loading') return <AreaLoader />;
  if (status === 'authed') return <Redirect to={safeReturnTo(search) ?? ROUTES.home} replace />;
  return <>{children}</>;
}
