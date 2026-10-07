import type { ReviewItem } from '@/api/review';


export type ReviewBadge = 'READY' | 'SCHEDULED' | 'MASTERED' | 'NONE';


export function reviewBadge(item: Pick<ReviewItem, 'reviewStatus'>): ReviewBadge {
  return item.reviewStatus ?? 'NONE';
}


export type ReviewChipKey = ReviewBadge | 'MISTAKES' | 'WITH_HELP';


export function reviewChips(
  item: Pick<ReviewItem, 'reviewStatus' | 'failures' | 'hintsUsed'>,
): ReviewChipKey[] {
  const chips: ReviewChipKey[] = [];
  const badge = reviewBadge(item);
  if (badge !== 'NONE') chips.push(badge);
  if (item.failures > 0) chips.push('MISTAKES');
  if (item.hintsUsed > 0) chips.push('WITH_HELP');
  return chips;
}
