import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import {
  DEFAULT_DEPTH,
  DEPTH_VALUES,
  depthPolicy,
  positionBudgetMs,
} from '@/features/game-review/utils/depth';



describe('Глубина разбора', () => {
  it('политика: выбранная глубина, одна линия, память и потоки по умолчанию', () => {
    
    expect(depthPolicy(16)).toEqual({
      limit: { depth: 16 },
      multiPv: 1,
      hashMb: 16,
      threads: 1,
    });
  });

  it('глубина по умолчанию — из списка шагов', () => {
    expect(DEPTH_VALUES).toContain(DEFAULT_DEPTH);
  });

  it('шаги идут по возрастанию и покрыты подписями с оценками времени', () => {
    
    expect([...DEPTH_VALUES]).toEqual([...DEPTH_VALUES].sort((a, b) => a - b));
    
    
    expect(STR.gameReview.depth.level).toHaveLength(DEPTH_VALUES.length);
    expect(STR.gameReview.depth.estimate).toHaveLength(DEPTH_VALUES.length);
  });

  it('потолок времени на позицию растёт с глубиной', () => {
    
    
    expect(positionBudgetMs(10)).toBe(30_000);
    expect(positionBudgetMs(12)).toBe(30_000);
    expect(positionBudgetMs(14)).toBe(60_000);
    expect(positionBudgetMs(16)).toBe(60_000);
    expect(positionBudgetMs(18)).toBe(120_000);
    expect(positionBudgetMs(20)).toBe(120_000);
  });

  it('потолок не убывает по списку шагов', () => {
    
    const budgets = DEPTH_VALUES.map((depth) => positionBudgetMs(depth));

    
    budgets.forEach((ms, index) => {
      expect(ms).toBeGreaterThan(0);
      if (index > 0) expect(ms).toBeGreaterThanOrEqual(budgets[index - 1]);
    });
  });
});
