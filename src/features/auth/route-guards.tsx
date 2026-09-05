import type { ReactNode } from 'react';
import { Redirect } from 'wouter';
import { RouteLoading } from '@/components/route-loading';
import { useAuth } from '@/features/auth/auth-context';


export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <RouteLoading />;
  if (status === 'guest') return <Redirect href="/login" />;
  return <>{children}</>;
}


export function GuestOnly({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <RouteLoading />;
  if (status === 'authed') return <Redirect href="/" />;
  return <>{children}</>;
}
