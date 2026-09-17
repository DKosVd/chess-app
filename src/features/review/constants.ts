import type { PlayBucket, ReviewFilter } from '@/api/review';
import { ROUTES } from '@/routes';
import { NEUTRAL_TONE_CLASS, QUIET_TONE_CLASS, VERDICT_TONE_CLASS } from '@/ui/tone';


export const REVIEW_FILTERS: ReviewFilter[] = [
  'ALL',
  'DUE',
  'DUE_PLAY_NOW',
  'LEARNING_PLAY_NOW',
  'WAITING',
  'ERRORS',
  'WITH_HELP',
  'MASTERED',
  'FAVORITES',
];


export const PLAY_BUCKET_TONE: Record<PlayBucket, string> = {
  DUE_PLAY_NOW: 'border-hint/40 bg-hint/10 text-hint',
  LEARNING_PLAY_NOW: 'border-info/40 bg-info/10 text-info',
  WAITING: NEUTRAL_TONE_CLASS,
  MASTERED: VERDICT_TONE_CLASS.success,
  NONE: QUIET_TONE_CLASS,
};


export function reviewPositionHref(positionId: string): string {
  return ROUTES.reviewPosition.replace(':positionId', positionId);
}
