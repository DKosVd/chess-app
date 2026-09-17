import type { ReviewItem } from '@/api/review';


export type ReviewBadge = 'DUE_PLAY_NOW' | 'LEARNING_PLAY_NOW' | 'WAITING' | 'MASTERED' | 'NONE';


export function reviewBadge(item: Pick<ReviewItem, 'reviewStatus' | 'playNow'>): ReviewBadge {
  if (item.reviewStatus === 'MASTERED') return 'MASTERED';
  if (item.reviewStatus === 'NONE') return 'NONE';
  if (!item.playNow) return 'WAITING';
  return item.reviewStatus === 'LEARNING' ? 'LEARNING_PLAY_NOW' : 'DUE_PLAY_NOW';
}
