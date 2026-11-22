import { ROUTES } from '@/routes';


export function planTaskHref(positionId: string): string {
  return ROUTES.planTask.replace(':positionId', encodeURIComponent(positionId));
}


export const PLAN_CARD_FILL = 'flex flex-1 flex-col';


export const PLAN_CATEGORY_TONES: Record<string, string> = {
  tactics: 'border-accent-edge bg-accent-soft text-accent-text',
  calculation: 'border-miss-edge bg-miss-soft text-miss-text',
  strategy: 'border-gold-edge bg-gold-soft text-gold-text',
  defense: 'border-hint-edge bg-hint-soft text-hint-text',
  endgame: 'border-info-edge bg-info-soft text-info-text',
};


export const PLAN_CATEGORY_TONE_FALLBACK = PLAN_CATEGORY_TONES.endgame ?? '';
