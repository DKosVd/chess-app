import type { ReactNode } from 'react';
import { Redirect } from 'wouter';
import { RouteSkeleton } from '@/components/route-skeleton';
import { useAuthStatus } from '@/features/auth/use-auth';
import { ROUTES } from '@/routes';


export function RequireAuth({ children }: { children: ReactNode }) {
  
  const status = useAuthStatus();
  if (status === 'loading') return <RouteSkeleton />;
  if (status === 'guest') return <Redirect href={ROUTES.login} />;
  return <>{children}</>;
}


export function GuestOnly({ children }: { children: ReactNode }) {
  const status = useAuthStatus();
  if (status === 'loading') return <RouteSkeleton />;
  if (status === 'authed') return <Redirect href={ROUTES.home} />;
  return <>{children}</>;
}
