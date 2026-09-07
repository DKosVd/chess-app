import { useQuery } from '@tanstack/react-query';
import { ratingApi, type RatingMeResponse, type WeeklyReview } from '@/api/rating';
import { mondayIso } from './stats-utils';


export function useRatingMe(userId: string | undefined) {
  return useQuery<RatingMeResponse>({
    queryKey: ['stats', 'rating', userId],
    queryFn: ratingApi.me,
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}

export function useWeeklyReview(userId: string | undefined) {
  const weekStart = mondayIso();
  return useQuery<WeeklyReview>({
    queryKey: ['stats', 'weekly', weekStart, userId],
    queryFn: () => ratingApi.weeklyReview(weekStart),
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}
