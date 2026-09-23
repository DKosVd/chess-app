import { describe, expect, it } from 'vitest';
import type { EngineEval } from '@/features/engine/uci';
import { bossMoveOf, bossResigns, thinkDelayMs } from './boss-move';
import { BOSS_RESIGN_CP, BOSS_THINK_MIN_MS } from './constants';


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

describe('Сдача босса', () => {
  it('сдаётся, когда его собственная оценка говорит «проиграно»', () => {
    
    expect(bossResigns({ kind: 'cp', value: BOSS_RESIGN_CP })).toBe(true);
    expect(bossResigns({ kind: 'cp', value: BOSS_RESIGN_CP - 1 })).toBe(true);
    expect(bossResigns({ kind: 'cp', value: BOSS_RESIGN_CP + 1 })).toBe(false);
    expect(bossResigns({ kind: 'cp', value: 120 })).toBe(false);
  });

  it('мат в свою пользу — тоже сдача, а мат в свою пользу на доске — нет', () => {
    
    expect(bossResigns({ kind: 'mate', value: -3 })).toBe(true);
    expect(bossResigns({ kind: 'mate', value: 3 })).toBe(false);
  });

  it('без оценки не сдаётся: неполный поиск — не повод закрыть партию', () => {
    
    expect(bossResigns(null)).toBe(false);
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
