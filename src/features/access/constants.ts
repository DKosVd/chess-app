import type { Tier } from '@/api/auth';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export type AccessFeature = 'review' | 'challenge' | 'billing';


export const FEATURE_ACCESS: Record<AccessFeature, readonly Tier[]> = {
  review: ['LITE', 'PRO'],
  challenge: ['LITE', 'PRO'],
  billing: ['FREE', 'LITE', 'PRO'],
};

export type AppNavId =
  | 'home'
  | 'training'
  | 'diagnostic'
  | 'catalog'
  | 'review'
  | 'challenge'
  | 'billing'
  | 'stats'
  | 'settings';


export interface AppNavItem {
  id: AppNavId;
  href: string;
  label: string;
  
  feature?: AccessFeature;
  
  hideWhenGroupKnown?: boolean;
}


export const APP_NAV_ITEMS: AppNavItem[] = [
  { id: 'home', href: ROUTES.home, label: STR.nav.home },
  { id: 'training', href: ROUTES.trainingRoom, label: STR.nav.trainingRoom },
  
  {
    id: 'diagnostic',
    href: ROUTES.diagnostic,
    label: STR.nav.diagnostic,
    hideWhenGroupKnown: true,
  },
  
  { id: 'catalog', href: ROUTES.catalog, label: STR.nav.catalog },
  { id: 'review', href: ROUTES.review, label: STR.nav.review, feature: 'review' },
  { id: 'challenge', href: ROUTES.challenge, label: STR.nav.challenge, feature: 'challenge' },
  { id: 'billing', href: ROUTES.billing, label: STR.nav.billing, feature: 'billing' },
  
  { id: 'stats', href: ROUTES.stats, label: STR.nav.stats },
  { id: 'settings', href: ROUTES.settings, label: STR.nav.settings },
];
