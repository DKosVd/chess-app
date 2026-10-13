import { describe, expect, it } from 'vitest';
import type { DailyPlanBlock } from '@/api/daily-plan';
import { DEMO_POSITIONS } from '@/mocks/data/positions';
import { themeTasksOf } from '@/features/plan/hooks/use-theme-tasks';




function block(overrides: Partial<DailyPlanBlock> = {}): DailyPlanBlock {
  const [first, second] = DEMO_POSITIONS;
  if (!first || !second) throw new Error('В сиде моков нет двух позиций');
  return {
    topic: 'Тактика',
    themeId: 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2cd',
    themeCode: 'tactics',
    positionIds: [first.id, second.id],
    positions: [first, second],
    coreCount: 2,
    done: 1,
    completedPositionIds: [second.id],
    ...overrides,
  };
}

describe('Задачи темы дня', () => {
  it('без блока задач нет', () => {
    expect(themeTasksOf(null)).toEqual([]);
  });

  it('порядок задач — как в плане, статус — из completedPositionIds', () => {
    const tasks = themeTasksOf(block());
    const [first, second] = DEMO_POSITIONS;

    
    expect(tasks.map((task) => task.position.id)).toEqual([first?.id, second?.id]);
    expect(tasks.map((task) => task.closed)).toEqual([false, true]);
  });

  it('стенд отдал `null` вместо списка карточек — задач нет, а не падение', () => {
    
    expect(themeTasksOf(block({ positions: null, completedPositionIds: null }))).toEqual([]);
  });

  it('пустой день темы: карточек нет — и задач нет', () => {
    
    const tasks = themeTasksOf(block({ positionIds: [], positions: [], coreCount: 0 }));

    
    expect(tasks).toEqual([]);
  });
});
