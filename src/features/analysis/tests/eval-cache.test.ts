import { beforeEach, describe, expect, it } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import { analysisPolicy, VERDICT_POLICY } from '@/features/engine/utils/policy';
import {
  EVAL_CACHE_LIMIT,
  cachedEvaluation,
  evalKey,
  fenKey,
  rememberEvaluation,
  useEvalCacheStore,
} from '@/features/analysis/utils/eval-cache';




function evaluation(value: number, complete = true): EngineEval {
  return { score: { kind: 'cp', value }, depth: 18, pv: [], lines: [], complete };
}


const ANALYSIS = analysisPolicy({ movetimeMs: 30_000, multiPv: 1, hashMb: 16 });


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

  it('политика входит в ключ: разные поиски — разные записи', () => {
    
    expect(evalKey(FEN, VERDICT_POLICY)).not.toBe(evalKey(FEN, ANALYSIS));
    expect(evalKey(FEN, VERDICT_POLICY)).toBe(evalKey(FEN, VERDICT_POLICY));
    expect(evalKey(FEN, VERDICT_POLICY)).toContain('d18');
    expect(evalKey(FEN, ANALYSIS)).toContain('t30000');
  });

  it('сборка входит в ключ: числа разных движков не смешиваются', () => {
    
    const single = evalKey(FEN, ANALYSIS, 'lite-single');
    const multi = evalKey(FEN, ANALYSIS, 'lite-multi');

    
    expect(single).not.toBe(multi);
    expect(single).toContain('lite-single');
    expect(multi).toContain('lite-multi');
  });
});

describe('Память оценок', () => {
  it('запоминает оценку и отдаёт её по тому же ключу', () => {
    
    rememberEvaluation(FEN, VERDICT_POLICY, evaluation(30));

    
    expect(
      cachedEvaluation('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 4 3', VERDICT_POLICY)
        ?.score,
    ).toEqual({ kind: 'cp', value: 30 });
  });

  it('неизвестная позиция — null', () => {
    
    expect(cachedEvaluation('8/8/8/8/8/8/8/8 w - - 0 1', VERDICT_POLICY)).toBeNull();
  });

  it('неполный поиск не запоминаем', () => {
    
    rememberEvaluation(FEN, VERDICT_POLICY, evaluation(30, false));

    
    expect(cachedEvaluation(FEN, VERDICT_POLICY)).toBeNull();
  });
});

describe('Предел кэша', () => {
  it('держим не больше лимита, вытесняя самые старые', () => {
    
    for (let index = 0; index < EVAL_CACHE_LIMIT + 5; index += 1) {
      rememberEvaluation(fenOf(index), VERDICT_POLICY, evaluation(index));
    }

    
    expect(useEvalCacheStore.getState().evals.size).toBe(EVAL_CACHE_LIMIT);
    expect(cachedEvaluation(fenOf(0), VERDICT_POLICY)).toBeNull();
    expect(cachedEvaluation(fenOf(EVAL_CACHE_LIMIT + 4), VERDICT_POLICY)).not.toBeNull();
  });

  it('повторная запись омолаживает позицию', () => {
    
    rememberEvaluation(fenOf(1), VERDICT_POLICY, evaluation(1));
    rememberEvaluation(fenOf(2), VERDICT_POLICY, evaluation(2));
    rememberEvaluation(fenOf(3), VERDICT_POLICY, evaluation(3));
    rememberEvaluation(fenOf(1), VERDICT_POLICY, evaluation(11));

    
    for (let index = 0; index < EVAL_CACHE_LIMIT - 2; index += 1) {
      rememberEvaluation(fenOf(100 + index), VERDICT_POLICY, evaluation(index));
    }

    
    expect(useEvalCacheStore.getState().evals.size).toBe(EVAL_CACHE_LIMIT);
    expect(cachedEvaluation(fenOf(2), VERDICT_POLICY)).toBeNull();
    expect(cachedEvaluation(fenOf(1), VERDICT_POLICY)?.score).toEqual({ kind: 'cp', value: 11 });
  });
});
