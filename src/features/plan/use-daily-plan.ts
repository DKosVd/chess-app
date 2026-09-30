import { useQuery } from '@tanstack/react-query';
import { useAccess } from '@/features/access/use-access';
import { dailyPlanQueryOptions } from './queries';


export function useDailyPlan(userId: string | undefined) {
  const access = useAccess();

  return useQuery(dailyPlanQueryOptions(userId, access.canAccess('plan')));
}
