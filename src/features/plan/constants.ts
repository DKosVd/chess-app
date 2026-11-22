import { ROUTES } from '@/routes';


export function planTaskHref(positionId: string): string {
  return ROUTES.planTask.replace(':positionId', encodeURIComponent(positionId));
}


export const PLAN_CARD_FILL = 'flex flex-1 flex-col';
