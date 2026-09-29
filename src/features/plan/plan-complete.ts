import type { DailyPlan } from '@/api/daily-plan';


export function isPlanComplete(
  plan: Pick<DailyPlan, 'blocks' | 'plannedCount'> | undefined,
): boolean {
  if (!plan || plan.plannedCount <= 0) return false;
  
  return plan.blocks.every((block) => block.coreCount <= 0 || block.done >= block.coreCount);
}
