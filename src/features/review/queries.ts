import { queryOptions } from '@tanstack/react-query';
import { reviewApi, type ReviewFilter } from '@/api/review';


export const reviewKeys = {
  all: ['review'] as const,
  byUser: (userId: string | undefined) => ['review', userId] as const,
  list: (userId: string | undefined, filter: ReviewFilter) => ['review', userId, filter] as const,
};


export function reviewListQueryOptions(userId: string | undefined, filter: ReviewFilter) {
  return queryOptions({
    queryKey: reviewKeys.list(userId, filter),
    queryFn: () => reviewApi.list(filter),
    enabled: Boolean(userId),
    staleTime: 15_000,
  });
}
