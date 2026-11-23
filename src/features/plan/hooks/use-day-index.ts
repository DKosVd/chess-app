import { useDailyPlan } from '@/features/plan/hooks/use-daily-plan';
import { useProgress } from '@/features/progress/hooks/use-progress';


export function useDayIndex(userId: string | undefined, planAllowed?: boolean) {
  return {
    plan: useDailyPlan(userId, planAllowed),
    progress: useProgress(userId),
  };
}
