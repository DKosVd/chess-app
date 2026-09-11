import type { PlayBucket, ReviewFilter } from '@/api/review';
import { ROUTES } from '@/routes';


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
  DUE_PLAY_NOW: 'border-warning/40 bg-warning/10 text-warning',
  LEARNING_PLAY_NOW: 'border-info/40 bg-info/10 text-info',
  WAITING: 'border-border-strong bg-surface-2 text-ink-muted',
  MASTERED: 'border-success/30 bg-success/10 text-success',
  NONE: 'border-border bg-surface-2 text-ink-faint',
};


export function reviewPositionHref(positionId: string): string {
  return ROUTES.reviewPosition.replace(':positionId', positionId);
}
