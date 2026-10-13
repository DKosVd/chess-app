import { describe, expect, it } from 'vitest';
import type { DailyPlanBlock } from '@/api/daily-plan';
import { isPlanComplete } from '@/features/plan/utils/plan-complete';




function block(cards: number, closed: number, coreCount = cards): DailyPlanBlock {
  const positions = Array.from({ length: cards }, (_, index) => ({ id: `p${index}` }));
  return {
    topic: 'Тактика',
    themeId: 'theme-1',
    themeCode: 'tactics',
    positionIds: positions.map((position) => position.id),
    coreCount,
    done: closed,
    completedPositionIds: positions.slice(0, closed).map((position) => position.id),
    positions,
  } as unknown as DailyPlanBlock;
}


const plan = (blocks: DailyPlanBlock[]) => ({ blocks });

describe('План дня: состояние завершения', () => {
  it('все темы закрыты — день закрыт', () => {
    
    expect(isPlanComplete(plan([block(3, 3), block(2, 2)]))).toBe(true);
  });

  it('есть незакрытая тема — день открыт', () => {
    
    expect(isPlanComplete(plan([block(3, 3), block(2, 1)]))).toBe(false);
  });

  it('тема без выданных карточек день не открывает: решать в ней нечего', () => {
    
    expect(isPlanComplete(plan([block(0, 0, 7), block(1, 1)]))).toBe(true);
  });

  it('квота больше выдачи не держит день открытым', () => {
    
    expect(isPlanComplete(plan([block(1, 1, 7)]))).toBe(true);
  });

  it('повреждённые данные не роняют правило: `blocks: null` и `positions: null`', () => {
    
    expect(isPlanComplete({ blocks: null })).toBe(false);
    const broken = { ...block(0, 0, 7), positions: null, positionIds: null } as DailyPlanBlock;
    expect(isPlanComplete({ blocks: [broken, block(1, 1)] })).toBe(true);
  });

  it('пустой план — не завершение: карточки ещё не раздали', () => {
    
    expect(isPlanComplete(plan([]))).toBe(false);
    expect(isPlanComplete(plan([block(0, 0, 5)]))).toBe(false);
    expect(isPlanComplete(undefined)).toBe(false);
  });
});
