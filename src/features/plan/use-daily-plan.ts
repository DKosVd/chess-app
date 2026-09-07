import { useQuery } from '@tanstack/react-query';
import { dailyPlanQueryOptions } from './queries';


export function useDailyPlan(userId: string | undefined) {
  return useQuery(dailyPlanQueryOptions(userId));
}
