import { queryOptions } from '@tanstack/react-query';
import { reviewApi, type ReviewFilter, type ReviewKind } from '@/api/review';


export const REVIEW_PAGE_SIZE = 20;


export const reviewKeys = {
  all: ['review'] as const,
  byUser: (userId: string | undefined) => ['review', userId] as const,
  list: (userId: string | undefined, filter: ReviewFilter, page: number, kind: ReviewKind | null) =>
    ['review', userId, filter, kind, page] as const,
  
  due: (userId: string | undefined) => ['review', userId, 'due'] as const,
};


export function reviewListQueryOptions(
  userId: string | undefined,
  filter: ReviewFilter,
  page = 1,
  kind: ReviewKind | null = null,
) {
  return queryOptions({
    queryKey: reviewKeys.list(userId, filter, page, kind),
    queryFn: () => reviewApi.list(filter, page, REVIEW_PAGE_SIZE, kind ?? undefined),
    enabled: Boolean(userId),
    staleTime: 15_000,
    placeholderData: (prev) => prev,
  });
}


export function reviewDueQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: reviewKeys.due(userId),
    queryFn: () => reviewApi.due(),
    enabled: Boolean(userId),
    staleTime: 30_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
