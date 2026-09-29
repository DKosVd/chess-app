


export const SKELETON_KINDS = [
  
  'board',
  
  'home',
  
  'stats',
  
  'review',
  
  'catalog',
  
  'course',
  
  'theme',
  
  'pick',
  
  'challenge',
  
  'playground',
  
  'drills',
  
  'drillKind',
  
  'puzzles',
  
  'billing',
  
  'profile',
  
  'login',
  
  'register',
  
  'onboarding',
] as const;

export type SkeletonKind = (typeof SKELETON_KINDS)[number];


export const DEFAULT_SKELETON: SkeletonKind = 'home';


export interface SkeletonEntry {
  path: string;
  
  skeleton?: SkeletonKind;
}


export function skeletonOf(
  entries: readonly SkeletonEntry[],
  matches: (pattern: string) => boolean,
): SkeletonKind {
  return entries.find((entry) => matches(entry.path))?.skeleton ?? DEFAULT_SKELETON;
}
