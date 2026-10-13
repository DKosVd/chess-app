import { describe, expect, it } from 'vitest';
import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';
import { blockCounts, planCounts, planPercent } from '@/features/plan/utils/plan-counts';




const card = (id: string): Position => ({ id }) as Position;


function block(over: Partial<DailyPlanBlock> = {}): DailyPlanBlock {
  return {
    topic: 'Тактика',
    themeId: 'theme-1',
    themeCode: 'tactics',
    positionIds: [],
    positions: [],
    coreCount: 0,
    done: 0,
    completedPositionIds: [],
    ...over,
  };
}

describe('Цифры блока плана', () => {
  it('счёт идёт по выданным карточкам, а не по квоте темы', () => {
    
    const counts = blockCounts(
      block({
        coreCount: 7,
        positionIds: ['a', 'b'],
        positions: [card('a'), card('b')],
        done: 1,
        completedPositionIds: ['a'],
      }),
    );
    expect(counts).toEqual({ planned: 2, done: 1 });
  });

  it('пустая выдача — это «задач нет», даже когда квота и id на месте', () => {
    const counts = blockCounts(block({ coreCount: 7, positionIds: ['a', 'b', 'c'] }));
    expect(counts).toEqual({ planned: 0, done: 0 });
  });

  it('стенд отдал `null` вместо списков — это «задач нет», а не падение', () => {
    
    
    const broken = block({ coreCount: 7, positions: null, completedPositionIds: null });

    
    expect(blockCounts(broken)).toEqual({ planned: 0, done: 0 });
  });

  it('тематический блок без списка тем (`blocks: null`) день не ломает', () => {
    const plan = { blocks: null };
    expect(planCounts(plan)).toEqual({ planned: 0, done: 0 });
    expect(planPercent(plan)).toBe(0);
  });

  it('закрытый id без карточки в «решено» не попадает: решать было нечем', () => {
    const counts = blockCounts(
      block({ positions: [card('a')], completedPositionIds: ['a', 'ghost'] }),
    );
    expect(counts).toEqual({ planned: 1, done: 1 });
  });
});

describe('Цифры дня', () => {
  it('складываются по темам: и выдача, и решённое', () => {
    const plan = {
      blocks: [
        block({ positions: [card('a'), card('b')], completedPositionIds: ['a'] }),
        block({ positions: [card('c')], completedPositionIds: ['c'] }),
        block({ coreCount: 5 }),
      ],
    };
    expect(planCounts(plan)).toEqual({ planned: 3, done: 2 });
    expect(planPercent(plan)).toBe(67);
  });

  it('день без выданных задач — это 0 %, а не деление на ноль', () => {
    expect(planCounts({ blocks: [block({ coreCount: 5 })] })).toEqual({ planned: 0, done: 0 });
    expect(planPercent({ blocks: [] })).toBe(0);
  });
});
