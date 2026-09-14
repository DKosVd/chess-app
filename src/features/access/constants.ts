import type { Tier } from '@/api/auth';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export const ACCESS = {
  
  training: ['FREE', 'LITE', 'PRO'],
  drills: ['FREE', 'LITE', 'PRO'],
  analysis: ['FREE', 'LITE', 'PRO'],
  catalog: ['FREE', 'LITE', 'PRO'],
  review: ['LITE', 'PRO'],
  challenge: ['LITE', 'PRO'],
  stats: ['FREE', 'LITE', 'PRO'],
  settings: ['FREE', 'LITE', 'PRO'],
  billing: ['FREE', 'LITE', 'PRO'],
  
  plan: ['LITE', 'PRO'],
  trainingCategories: ['LITE', 'PRO'],
  premiumCourse: ['LITE', 'PRO'],
} as const satisfies Record<string, readonly Tier[]>;


export type AccessFeature = keyof typeof ACCESS;


export const LIMITS = {
  
  catalogIdeas: 3,
  
  catalogGames: 5,
} as const;


export type AccessLimit = keyof typeof LIMITS;

export type AppNavId =
  | 'home'
  | 'training'
  | 'analysis'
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
}


export const APP_NAV_ITEMS: AppNavItem[] = [
  { id: 'home', href: ROUTES.home, label: STR.nav.home },
  { id: 'training', href: ROUTES.trainingRoom, label: STR.nav.trainingRoom },
  
  { id: 'analysis', href: ROUTES.analysis, label: STR.nav.analysis },
  
  { id: 'catalog', href: ROUTES.catalog, label: STR.nav.catalog },
  { id: 'review', href: ROUTES.review, label: STR.nav.review, feature: 'review' },
  { id: 'challenge', href: ROUTES.challenge, label: STR.nav.challenge, feature: 'challenge' },
  { id: 'billing', href: ROUTES.billing, label: STR.nav.billing, feature: 'billing' },
  
  { id: 'stats', href: ROUTES.stats, label: STR.nav.stats },
  { id: 'settings', href: ROUTES.settings, label: STR.nav.settings },
];
