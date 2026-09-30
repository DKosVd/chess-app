import type { ReviewItem } from '@/api/review';


export type ReviewBadge = 'DUE_PLAY_NOW' | 'LEARNING_PLAY_NOW' | 'WAITING' | 'MASTERED' | 'NONE';


export function reviewBadge(item: Pick<ReviewItem, 'reviewStatus' | 'playNow'>): ReviewBadge {
  if (item.reviewStatus === 'MASTERED') return 'MASTERED';
  if (item.reviewStatus === 'NONE') return 'NONE';
  if (!item.playNow) return 'WAITING';
  return item.reviewStatus === 'LEARNING' ? 'LEARNING_PLAY_NOW' : 'DUE_PLAY_NOW';
}


export type ReviewChipKey = ReviewBadge | 'MISTAKES' | 'WITH_HELP';


export function reviewChips(
  item: Pick<ReviewItem, 'reviewStatus' | 'playNow' | 'failures' | 'hintsUsed'>,
): ReviewChipKey[] {
  const chips: ReviewChipKey[] = [];
  const badge = reviewBadge(item);
  if (badge !== 'NONE') chips.push(badge);
  if (item.failures > 0) chips.push('MISTAKES');
  if (item.hintsUsed > 0) chips.push('WITH_HELP');
  return chips;
}
