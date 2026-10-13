import { describe, expect, it } from 'vitest';
import { independentPercent, solvedPercent } from '@/features/stats/utils/weekly-metrics';




const WEEK = { positionsAttempted: 10, independent: 4, withError: 3, withHelp: 1 };

describe('Неделя: доли попыток', () => {
  it('решённое — сам, после ошибки или с подсказкой; самостоятельно — только сам', () => {
    
    expect(solvedPercent(WEEK)).toBe(80);
    expect(independentPercent(WEEK)).toBe(40);
  });

  it('пустая неделя — нули, а не деление на ноль', () => {
    
    expect(
      solvedPercent({ positionsAttempted: 0, independent: 0, withError: 0, withHelp: 0 }),
    ).toBe(0);
    expect(
      independentPercent({ positionsAttempted: 0, independent: 0, withError: 0, withHelp: 0 }),
    ).toBe(0);
  });

  it('доля не превышает 100 % и не уходит в минус, даже если счётчики спорят', () => {
    
    const noisy = { positionsAttempted: 5, independent: 9, withError: -2, withHelp: 0 };

    
    expect(solvedPercent(noisy)).toBe(100);
    expect(independentPercent(noisy)).toBe(100);
  });
});
