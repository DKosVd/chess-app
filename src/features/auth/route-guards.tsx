import type { ReactNode } from 'react';
import { Redirect } from 'wouter';
import { RouteLoading } from '@/components/route-loading';
import { useAuthStatus } from '@/features/auth/use-auth';
import { ROUTES } from '@/routes';


export function RequireAuth({ children }: { children: ReactNode }) {
  
  const status = useAuthStatus();
  if (status === 'loading') return <RouteLoading />;
  if (status === 'guest') return <Redirect href={ROUTES.login} />;
  return <>{children}</>;
}


export function GuestOnly({ children }: { children: ReactNode }) {
  const status = useAuthStatus();
  if (status === 'loading') return <RouteLoading />;
  if (status === 'authed') return <Redirect href={ROUTES.home} />;
  return <>{children}</>;
}
