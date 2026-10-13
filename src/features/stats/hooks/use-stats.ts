import { useQuery } from '@tanstack/react-query';
import { weeklyReviewQueryOptions } from '@/features/stats/api/queries';


export function useWeeklyReview(userId: string | undefined) {
  return useQuery(weeklyReviewQueryOptions(userId));
}
