import { type Icon as PhosphorIcon } from '@phosphor-icons/react';
import type { Tier } from '@/api/auth';


const ALL_TIERS: ReadonlySet<Tier> = new Set<Tier>(['FREE', 'LITE', 'PRO']);
const PAID_TIERS: ReadonlySet<Tier> = new Set<Tier>(['LITE', 'PRO']);


export const ACCESS = {
  
  training: ALL_TIERS,
  drills: ALL_TIERS,
  analysis: ALL_TIERS,
  
  
  gameReview: ALL_TIERS,
  
  editor: ALL_TIERS,
  catalog: ALL_TIERS,
  
  studies: ALL_TIERS,
  
  events: ALL_TIERS,
  review: PAID_TIERS,
  challenge: PAID_TIERS,
  stats: ALL_TIERS,
  
  
  playground: ALL_TIERS,
  profile: ALL_TIERS,
  shop: ALL_TIERS,
  settings: ALL_TIERS,
  billing: ALL_TIERS,
  feedback: ALL_TIERS,
  
  plan: PAID_TIERS,
  premiumCourse: PAID_TIERS,
  
  puzzles: ALL_TIERS,
} as const satisfies Record<string, ReadonlySet<Tier>>;


export type AccessFeature = keyof typeof ACCESS;


export const LIMITS = {
  
  catalogIdeas: 3,
  
  catalogGames: 5,
} as const;


export type AccessLimit = keyof typeof LIMITS;


export type AppNavId =
  | 'home'
  | 'training'
  | 'trainDrills'
  | 'trainMasterMoves'
  | 'trainPuzzles'
  | 'trainChallenge'
  | 'analysis'
  | 'gameReview'
  | 'editor'
  | 'catalog'
  
  | 'catalogCourses'
  | 'catalogIdeas'
  | 'catalogGames'
  | 'studies'
  | 'events'
  | 'review'
  | 'playground'
  | 'stats'
  | 'settings'
  | 'feedback';


export interface NavChild {
  id: AppNavId;
  href: string;
  label: string;
  icon: PhosphorIcon;
}


export type NavSection = 'tools';


export interface NavItem {
  id: AppNavId;
  href: string;
  label: string;
  
  section?: NavSection;
  
  icon: PhosphorIcon;
  
  children?: readonly NavChild[];
}


export interface NavMetric {
  
  value: string;
  
  title: string;
  
  tone?: 'ink' | 'pencil';
}


export type NavMetrics = Partial<Record<AppNavId, NavMetric>>;
