import { queryOptions } from '@tanstack/react-query';
import { ratingApi } from '@/api/rating';
import { mondayIso } from './stats-utils';


export const statsKeys = {
  all: ['stats'] as const,
  rating: (userId: string | undefined) => ['stats', 'rating', userId] as const,
  weekly: (weekStart: string, userId: string | undefined) =>
    ['stats', 'weekly', weekStart, userId] as const,
};


export function ratingMeQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: statsKeys.rating(userId),
    queryFn: ratingApi.me,
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}


export function weeklyReviewQueryOptions(userId: string | undefined) {
  const weekStart = mondayIso();
  return queryOptions({
    queryKey: statsKeys.weekly(weekStart, userId),
    queryFn: () => ratingApi.weeklyReview(weekStart),
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}
