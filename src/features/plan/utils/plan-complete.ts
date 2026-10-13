import type { DailyPlan } from '@/api/daily-plan';
import { blockCounts, planCounts } from './plan-counts';


export function isPlanComplete(plan: Pick<DailyPlan, 'blocks'> | undefined): boolean {
  if (!plan) return false;
  
  
  const blocks = plan.blocks ?? [];
  if (planCounts({ blocks }).planned <= 0) return false;
  
  return blocks.every((block) => {
    const counts = blockCounts(block);
    return counts.planned === 0 || counts.done >= counts.planned;
  });
}
