import type { ReviewFilter } from '@/api/review';
import { ROUTES } from '@/routes';


export const REVIEW_FILTERS: ReviewFilter[] = [
  'ALL',
  'DUE',
  'ERRORS',
  'WITH_HELP',
  'MASTERED',
  'FAVORITES',
];


export function reviewPositionHref(positionId: string): string {
  return ROUTES.reviewPosition.replace(':positionId', positionId);
}
