import type { ReactNode } from 'react';
import { Redirect } from 'wouter';
import { AreaLoader } from '@/components/ui/loader';
import { useAuthStatus } from '@/features/auth/hooks/use-auth';
import { ROUTES } from '@/routes';


export function RequireAuth({ children }: { children: ReactNode }) {
  
  const status = useAuthStatus();
  if (status === 'loading') return <AreaLoader />;
  if (status === 'guest') return <Redirect href={ROUTES.login} />;
  return <>{children}</>;
}


export function GuestOnly({ children }: { children: ReactNode }) {
  const status = useAuthStatus();
  if (status === 'loading') return <AreaLoader />;
  if (status === 'authed') return <Redirect href={ROUTES.home} />;
  return <>{children}</>;
}
