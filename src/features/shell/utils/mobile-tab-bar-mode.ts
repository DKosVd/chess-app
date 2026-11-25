import type { NavMetrics } from '@/features/access/constants';
import { ROUTES } from '@/routes';




export const MOBILE_TABS = ['home', 'menu', 'profile'] as const;

export type MobileTab = (typeof MOBILE_TABS)[number];


export function activeTabOf(location: string, menuOpen: boolean): MobileTab | null {
  if (menuOpen) return 'menu';
  if (location === ROUTES.home) return 'home';
  if (location === ROUTES.profile || location.startsWith(`${ROUTES.profile}/`)) return 'profile';
  return null;
}


export function hasPendingNav(metrics: NavMetrics | undefined): boolean {
  return Object.keys(metrics ?? {}).length > 0;
}
