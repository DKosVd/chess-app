import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { DEFAULT_DEPTH, DEPTH_VALUES, POSITION_BUDGET_MS, depthPolicy } from './depth';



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

  it('потолок времени на позицию положительный', () => {
    expect(POSITION_BUDGET_MS).toBeGreaterThan(0);
  });
});
