import { describe, expect, it } from 'vitest';
import { isPlanComplete } from './plan-complete';



const plan = (
  blocks: { coreCount: number; done: number }[],
  plannedCount = blocks.reduce((sum, block) => sum + block.coreCount, 0),
) => ({ plannedCount, blocks }) as unknown as Parameters<typeof isPlanComplete>[0];

describe('План дня: состояние завершения', () => {
  it('все темы закрыты — день закрыт', () => {
    
    expect(
      isPlanComplete(
        plan([
          { coreCount: 3, done: 3 },
          { coreCount: 2, done: 2 },
        ]),
      ),
    ).toBe(true);
  });

  it('есть незакрытая тема — день открыт', () => {
    
    expect(
      isPlanComplete(
        plan([
          { coreCount: 3, done: 3 },
          { coreCount: 2, done: 1 },
        ]),
      ),
    ).toBe(false);
  });

  it('тема без квоты день не закрывает и не открывает', () => {
    
    expect(
      isPlanComplete(
        plan([
          { coreCount: 0, done: 0 },
          { coreCount: 1, done: 1 },
        ]),
      ),
    ).toBe(true);
  });

  it('пустой план — не завершение: позиции ещё не раздали', () => {
    
    expect(isPlanComplete(plan([], 0))).toBe(false);
    expect(isPlanComplete(undefined)).toBe(false);
  });
});
