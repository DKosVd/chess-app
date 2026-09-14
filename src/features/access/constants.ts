import type { Tier } from '@/api/auth';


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


export interface NavItem {
  id: AppNavId;
  href: string;
  label: string;
}
