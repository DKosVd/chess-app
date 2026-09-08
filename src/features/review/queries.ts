import { queryOptions } from '@tanstack/react-query';
import { reviewApi, type ReviewFilter } from '@/api/review';


export const REVIEW_PAGE_SIZE = 20;


export const reviewKeys = {
  all: ['review'] as const,
  byUser: (userId: string | undefined) => ['review', userId] as const,
  list: (userId: string | undefined, filter: ReviewFilter, page: number) =>
    ['review', userId, filter, page] as const,
};


export function reviewListQueryOptions(userId: string | undefined, filter: ReviewFilter, page = 1) {
  return queryOptions({
    queryKey: reviewKeys.list(userId, filter, page),
    queryFn: () => reviewApi.list(filter, page, REVIEW_PAGE_SIZE),
    enabled: Boolean(userId),
    staleTime: 15_000,
    placeholderData: (prev) => prev,
  });
}
