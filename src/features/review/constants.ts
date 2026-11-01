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
import { NEUTRAL_TONE_CLASS, QUIET_TONE_CLASS, TONE, VERDICT_TONE_CLASS } from '@/ui/tone';
import type { ReviewBadge, ReviewChipKey } from '@/features/review/utils/review-badge';


export const REVIEW_FILTERS: ReviewFilter[] = ['ALL', 'READY', 'FAVORITES'];


export const REVIEW_DEFAULT_FILTER: ReviewFilter = 'ALL';


export const REVIEW_HIDDEN_KINDS: readonly ReviewKind[] = ['GUESS', 'CHALLENGE', 'TRAINING_ROOM'];


export const REVIEW_KIND_OPTIONS: ReviewKind[] = REVIEW_KINDS.filter(
  (kind) => !REVIEW_HIDDEN_KINDS.includes(kind),
);


export { supportsReviewKind };


export const REVIEW_BADGE_TONE: Record<ReviewBadge, string> = {
  READY: TONE.warning,
  SCHEDULED: NEUTRAL_TONE_CLASS,
  MASTERED: VERDICT_TONE_CLASS.success,
  NONE: QUIET_TONE_CLASS,
};


export const REVIEW_CHIP_LABEL: Record<ReviewChipKey, string> = {
  READY: STR.review.badge.READY,
  SCHEDULED: STR.review.badge.SCHEDULED,
  MASTERED: STR.review.badge.MASTERED,
  NONE: STR.review.badge.NONE,
  MISTAKES: STR.review.filters.ERRORS,
  WITH_HELP: STR.review.filters.WITH_HELP,
};


export const REVIEW_CHIP_TONE: Record<ReviewChipKey, string> = {
  ...REVIEW_BADGE_TONE,
  MISTAKES: TONE.neutral,
  WITH_HELP: TONE.neutral,
};


export function reviewPositionHref(positionId: string): string {
  return ROUTES.reviewPosition.replace(':positionId', positionId);
}


export function reviewDrillHref(drillItemId: string): string {
  return ROUTES.reviewDrill.replace(':drillItemId', drillItemId);
}


export const REVIEW_SESSION_PARAM = 'session';


export function reviewProgressHref(sessionId: string): string {
  return `${ROUTES.reviewProgress}?${REVIEW_SESSION_PARAM}=${encodeURIComponent(sessionId)}`;
}


export function reviewSessionOf(search: string): string | null {
  const value = new URLSearchParams(search).get(REVIEW_SESSION_PARAM);
  return value ? value : null;
}


export function reviewRowTarget(item: ReviewItem): { href: string; label: string } | null {
  if (item.positionId) {
    return { href: reviewPositionHref(item.positionId), label: STR.review.openTask };
  }
  if (item.drillItemId) {
    return { href: reviewDrillHref(item.drillItemId), label: STR.review.repeatDrill };
  }
  if (item.fen) {
    return { href: fenHref(item.fen), label: STR.review.openAnalysis };
  }
  return null;
}
