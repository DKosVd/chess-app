import {
  REVIEW_KINDS,
  supportsReviewKind,
  type ReviewFilter,
  type ReviewItem,
  type ReviewKind,
} from '@/api/review';
import { fenHref } from '@/features/analysis/constants';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { NEUTRAL_TONE_CLASS, QUIET_TONE_CLASS, VERDICT_TONE_CLASS } from '@/ui/tone';
import type { ReviewBadge } from './review-badge';


export const REVIEW_FILTERS: ReviewFilter[] = [
  'ALL',
  'PLAY_NOW',
  'DUE',
  'LEARNING',
  'ERRORS',
  'HISTORY',
  'WITH_HELP',
  'MASTERED',
  'FAVORITES',
];


export const REVIEW_DEFAULT_FILTER: ReviewFilter = 'ALL';


export const REVIEW_KIND_OPTIONS: ReviewKind[] = [...REVIEW_KINDS];


export { supportsReviewKind };


export const REVIEW_BADGE_TONE: Record<ReviewBadge, string> = {
  DUE_PLAY_NOW: 'border-hint-edge bg-hint-soft text-hint-text',
  LEARNING_PLAY_NOW: 'border-info-edge bg-info-soft text-info-text',
  WAITING: NEUTRAL_TONE_CLASS,
  MASTERED: VERDICT_TONE_CLASS.success,
  NONE: QUIET_TONE_CLASS,
};


export function reviewPositionHref(positionId: string): string {
  return ROUTES.reviewPosition.replace(':positionId', positionId);
}


export function reviewRowTarget(item: ReviewItem): { href: string; label: string } | null {
  if (item.positionId) {
    return { href: reviewPositionHref(item.positionId), label: STR.review.openTask };
  }
  if (item.fen) {
    return { href: fenHref(item.fen), label: STR.review.openAnalysis };
  }
  return null;
}
