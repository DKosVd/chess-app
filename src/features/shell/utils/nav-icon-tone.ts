import type { AppNavId } from '@/features/access/constants';


export const NAV_ICON_TONE: Partial<Record<AppNavId, string>> = {
  
  home: 'bg-accent-soft text-accent-text',
  
  training: 'bg-good-soft text-good-text',
  
  analysis: 'bg-accent-soft text-accent-text',
  
  gameReview: 'bg-hint-soft text-hint-text',
  
  editor: 'bg-gold-soft text-gold-text',
  
  playground: 'bg-miss-soft text-miss-text',
  
  catalog: 'bg-hint-soft text-hint-text',
  
  review: 'bg-good-soft text-good-text',
  
  stats: 'bg-gold-soft text-gold-text',
};


export function navIconClass(id: AppNavId): string {
  return NAV_ICON_TONE[id] ?? 'text-ink-2';
}
