import { useQuery } from '@tanstack/react-query';
import { ratingMeQueryOptions, weeklyReviewQueryOptions } from './queries';


export function useRatingMe(userId: string | undefined) {
  return useQuery(ratingMeQueryOptions(userId));
}

export function useWeeklyReview(userId: string | undefined) {
  return useQuery(weeklyReviewQueryOptions(userId));
}
