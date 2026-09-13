import { beforeEach, describe, expect, it } from 'vitest';
import type { EngineEval } from '@/features/engine/engine-client';
import {
  EVAL_CACHE_LIMIT,
  cachedEvaluation,
  fenKey,
  rememberEvaluation,
  useEvalCacheStore,
} from './eval-cache';




function evaluation(value: number, complete = true): EngineEval {
  return { score: { kind: 'cp', value }, depth: 18, pv: [], lines: [], complete };
}


const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


function fenOf(index: number): string {
  return `pos-${index} w - - 0 1`;
}

beforeEach(() => {
  useEvalCacheStore.setState({ evals: new Map() });
});

describe('Ключ позиции', () => {
  it('счётчики полуходов и ходов в ключ не входят', () => {
    
    expect(fenKey('8/8/8/8/8/8/8/8 w - - 0 1')).toBe('8/8/8/8/8/8/8/8 w - -');
    expect(fenKey('8/8/8/8/8/8/8/8 w - - 7 42')).toBe(fenKey('8/8/8/8/8/8/8/8 w - - 0 1'));
  });
});

describe('Память оценок', () => {
  it('запоминает оценку и отдаёт её по тому же ключу', () => {
    
    rememberEvaluation(FEN, evaluation(30));

    
    expect(
      cachedEvaluation('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 4 3')?.score,
    ).toEqual({ kind: 'cp', value: 30 });
  });

  it('неизвестная позиция — null', () => {
    
    expect(cachedEvaluation('8/8/8/8/8/8/8/8 w - - 0 1')).toBeNull();
  });

  it('неполный поиск не запоминаем', () => {
    
    rememberEvaluation(FEN, evaluation(30, false));

    
    expect(cachedEvaluation(FEN)).toBeNull();
  });
});

describe('Предел кэша', () => {
  it('держим не больше лимита, вытесняя самые старые', () => {
    
    for (let index = 0; index < EVAL_CACHE_LIMIT + 5; index += 1) {
      rememberEvaluation(fenOf(index), evaluation(index));
    }

    
    expect(useEvalCacheStore.getState().evals.size).toBe(EVAL_CACHE_LIMIT);
    expect(cachedEvaluation(fenOf(0))).toBeNull();
    expect(cachedEvaluation(fenOf(EVAL_CACHE_LIMIT + 4))).not.toBeNull();
  });

  it('повторная запись омолаживает позицию', () => {
    
    rememberEvaluation(fenOf(1), evaluation(1));
    rememberEvaluation(fenOf(2), evaluation(2));
    rememberEvaluation(fenOf(3), evaluation(3));
    rememberEvaluation(fenOf(1), evaluation(11));

    
    for (let index = 0; index < EVAL_CACHE_LIMIT - 2; index += 1) {
      rememberEvaluation(fenOf(100 + index), evaluation(index));
    }

    
    expect(useEvalCacheStore.getState().evals.size).toBe(EVAL_CACHE_LIMIT);
    expect(cachedEvaluation(fenOf(2))).toBeNull();
    expect(cachedEvaluation(fenOf(1))?.score).toEqual({ kind: 'cp', value: 11 });
  });
});
