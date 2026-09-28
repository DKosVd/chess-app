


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
  
  'hub',
  
  'cards',
  
  'form',
] as const;

export type SkeletonKind = (typeof SKELETON_KINDS)[number];


export const DEFAULT_SKELETON: SkeletonKind = 'cards';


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
