import type { DailyPlan, DailyPlanBlock } from '@/api/daily-plan';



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
    positionIds: [
      'f3282fab-1111-4111-8111-111111111101',
      'f3282fab-1111-4111-8111-111111111102',
      'f3282fab-1111-4111-8111-111111111103',
      'f3282fab-1111-4111-8111-111111111104',
      'f3282fab-1111-4111-8111-111111111105',
      'f3282fab-1111-4111-8111-111111111106',
      'f3282fab-1111-4111-8111-111111111107',
      'f3282fab-1111-4111-8111-111111111108',
    ],
    coreCount: 2,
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
      plannedCount: 8,
      blocks: BLOCKS,
      visiblePositionIds: BLOCKS[0].positionIds,
    };
  },
};
