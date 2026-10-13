import { describe, expect, it } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/uci';
import { bossMoveOf, thinkDelayMs } from '@/features/playground/utils/boss-move';
import { BOSS_THINK_MIN_MS } from '@/features/playground/constants';


function evaluation(pv: string[]): EngineEval {
  return { score: { kind: 'cp', value: 0 }, depth: 12, pv, lines: [], complete: true };
}

describe('Ход босса', () => {
  it('играет первую линию движка', () => {
    
    expect(bossMoveOf(evaluation(['e2e4', 'e7e5']))).toBe('e2e4');
  });

  it('пустая линия — это отсутствие хода, а не ход наугад', () => {
    
    expect(bossMoveOf(evaluation([]))).toBeNull();
  });
});

describe('Пауза «подумать»', () => {
  it('мгновенный ответ движка добирается до минимальной паузы', () => {
    
    expect(thinkDelayMs(0, BOSS_THINK_MIN_MS)).toBe(BOSS_THINK_MIN_MS);
    expect(thinkDelayMs(300, BOSS_THINK_MIN_MS)).toBe(BOSS_THINK_MIN_MS - 300);
  });

  it('если поиск занял больше паузы, ждать нечего', () => {
    
    expect(thinkDelayMs(BOSS_THINK_MIN_MS, BOSS_THINK_MIN_MS)).toBe(0);
    expect(thinkDelayMs(12_000, BOSS_THINK_MIN_MS)).toBe(0);
  });

  it('отрицательное время (часы разошлись) считается нулём', () => {
    
    expect(thinkDelayMs(-50, BOSS_THINK_MIN_MS)).toBe(BOSS_THINK_MIN_MS);
  });
});
