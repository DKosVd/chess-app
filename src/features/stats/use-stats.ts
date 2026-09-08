import { useQuery } from '@tanstack/react-query';
import { weeklyReviewQueryOptions } from './queries';


export function useWeeklyReview(userId: string | undefined) {
  return useQuery(weeklyReviewQueryOptions(userId));
}
