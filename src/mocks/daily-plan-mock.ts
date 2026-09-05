import type { DailyPlan, DailyPlanBlock } from '@/api/daily-plan';
import { DEMO_POSITION_IDS } from '@/mocks/session-mock';



function localDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const BLOCKS: DailyPlanBlock[] = [
  {
    topic: 'Тактика',
    positionIds: DEMO_POSITION_IDS,
    coreCount: 1,
  },
];

export const dailyPlanMock = {
  async get(): Promise<DailyPlan> {
    return {
      date: localDate(),
      groupId: '02020202-0202-4202-8202-020202020202', 
      version: 1,
      source: 'BUDGET',
      timeBudget: 'M30_45',
      focusThemeId: null,
      plannedCount: DEMO_POSITION_IDS.length,
      blocks: BLOCKS,
      visiblePositionIds: DEMO_POSITION_IDS,
    };
  },
};
