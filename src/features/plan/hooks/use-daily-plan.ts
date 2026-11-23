import { useQuery } from '@tanstack/react-query';
import { useAccess } from '@/features/access/hooks/use-access';
import { dailyPlanQueryOptions } from '@/features/plan/api/queries';


export function useDailyPlan(userId: string | undefined, overriddenAccess?: boolean) {
  const access = useAccess();
  const allowed = overriddenAccess ?? access.canAccess('plan');

  return useQuery(dailyPlanQueryOptions(userId, allowed));
}
