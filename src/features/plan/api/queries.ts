import { queryOptions } from '@tanstack/react-query';
import { dailyPlanApi } from '@/api/daily-plan';


export const dailyPlanKeys = {
  all: ['plans', 'daily'] as const,
  detail: (userId: string | undefined) => ['plans', 'daily', userId] as const,
};


export function dailyPlanQueryOptions(userId: string | undefined, allowed: boolean) {
  return queryOptions({
    queryKey: dailyPlanKeys.detail(userId),
    queryFn: dailyPlanApi.get,
    enabled: Boolean(userId) && allowed,
    staleTime: 30_000,
    retry: false,
  });
}
