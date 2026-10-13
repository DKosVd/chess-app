import { useDailyPlan } from '@/features/plan/hooks/use-daily-plan';
import { useProgress } from '@/features/progress/hooks/use-progress';


export function useDayIndex(userId: string | undefined) {
  return {
    plan: useDailyPlan(userId),
    progress: useProgress(userId),
  };
}
