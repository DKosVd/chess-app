import type { ReviewItem, ReviewStatus } from '@/api/review';


export const REVIEW_ROW_RANK: Record<ReviewStatus | 'NONE', number> = {
  READY: 0,
  SCHEDULED: 1,
  MASTERED: 2,
  NONE: 3,
};


export function reviewRowRank(item: ReviewItem): number {
  return REVIEW_ROW_RANK[item.reviewStatus ?? 'NONE'];
}


export function orderReviewRows(items: readonly ReviewItem[]): ReviewItem[] {
  return [...items].sort((a, b) => reviewRowRank(a) - reviewRowRank(b));
}
