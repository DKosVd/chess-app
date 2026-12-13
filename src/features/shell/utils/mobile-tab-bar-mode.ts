import type { NavMetrics } from '@/features/access/constants';
import { ROUTES } from '@/routes';




export const MOBILE_TABS = ['home', 'training', 'catalog', 'tasks', 'profile'] as const;

export type MobileTab = (typeof MOBILE_TABS)[number];


export function activeTabOf(location: string): MobileTab | null {
  if (location === ROUTES.home) return 'home';
  if (location === ROUTES.tasks || location.startsWith(`${ROUTES.tasks}/`)) return 'tasks';
  if (location === ROUTES.trainingRoom || location.startsWith(`${ROUTES.trainingRoom}/`)) {
    return 'training';
  }
  if (location === ROUTES.catalog || location.startsWith(`${ROUTES.catalog}/`)) return 'catalog';
  if (location === ROUTES.profile || location.startsWith(`${ROUTES.profile}/`)) return 'profile';
  return null;
}


export function hasPendingNav(metrics: NavMetrics | undefined): boolean {
  return Object.keys(metrics ?? {}).length > 0;
}
