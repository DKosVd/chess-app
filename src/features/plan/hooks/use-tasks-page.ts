import { useAccess } from '@/features/access/hooks/use-access';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { isPlanComplete } from '@/features/plan/utils/plan-complete';
import { planCounts } from '@/features/plan/utils/plan-counts';
import { useDailyPlan } from './use-daily-plan';


export function useTasksPage() {
  const { user } = useAuth();
  const access = useAccess();
  const gamification = useGamification();
  const trialActive = gamification.data?.trial.active ?? false;
  const allowed = access.canAccess('plan') || trialActive;
  const plan = useDailyPlan(user?.id, allowed);

  return {
    plan,
    allowed,
    pending: access.status !== 'ready' || gamification.isLoading,
    counts: plan.data ? planCounts(plan.data) : { planned: 0, done: 0 },
    complete: isPlanComplete(plan.data),
  };
}
