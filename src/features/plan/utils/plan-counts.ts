import type { DailyPlan, DailyPlanBlock } from '@/api/daily-plan';


export interface PlanCounts {
  
  planned: number;
  
  done: number;
}


export function blockCounts(block: DailyPlanBlock): PlanCounts {
  
  
  const positions = block.positions ?? [];
  const closed = new Set(block.completedPositionIds ?? []);
  return {
    planned: positions.length,
    done: positions.filter((position) => closed.has(position.id)).length,
  };
}


export function planCounts(plan: Pick<DailyPlan, 'blocks'>): PlanCounts {
  return (plan.blocks ?? []).reduce<PlanCounts>(
    (sum, block) => {
      const counts = blockCounts(block);
      return { planned: sum.planned + counts.planned, done: sum.done + counts.done };
    },
    { planned: 0, done: 0 },
  );
}


export function planPercent(plan: Pick<DailyPlan, 'blocks'>): number {
  const { planned, done } = planCounts(plan);
  if (planned <= 0) return 0;
  return Math.round((done / planned) * 100);
}
