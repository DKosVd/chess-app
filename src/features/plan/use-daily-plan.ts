import { useQuery } from '@tanstack/react-query';
import { dailyPlanApi, type DailyPlan } from '@/api/daily-plan';


export function useDailyPlan(userId: string | undefined) {
  return useQuery<DailyPlan>({
    queryKey: ['plans', 'daily', userId],
    queryFn: dailyPlanApi.get,
    enabled: Boolean(userId),
    staleTime: 30_000,
    retry: false,
  });
}
