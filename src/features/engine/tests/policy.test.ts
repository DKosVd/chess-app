import { describe, expect, it } from 'vitest';
import { ENGINE_DEFAULT_THREADS } from '@/features/engine/constants';
import {
  analysisPolicy,
  depthOf,
  GUESS_POLICY,
  policyKey,
  VERDICT_POLICY,
} from '@/features/engine/utils/policy';



describe('Политика поиска: ключ', () => {
  it('одна и та же политика — один ключ', () => {
    expect(policyKey(VERDICT_POLICY)).toBe(policyKey({ ...VERDICT_POLICY }));
  });

  it('глубина, время, варианты, память и потоки различимы', () => {
    const base = policyKey(VERDICT_POLICY);

    expect(policyKey({ ...VERDICT_POLICY, limit: { depth: 15 } })).not.toBe(base);
    expect(policyKey({ ...VERDICT_POLICY, limit: { movetime: 5000 } })).not.toBe(base);
    expect(policyKey({ ...VERDICT_POLICY, multiPv: 3 })).not.toBe(base);
    expect(policyKey({ ...VERDICT_POLICY, hashMb: 64 })).not.toBe(base);
    
    expect(policyKey({ ...VERDICT_POLICY, threads: 4 })).not.toBe(base);
  });

  it('вид лимита виден в ключе: глубина и время не путаются', () => {
    
    const byDepth = policyKey({ limit: { depth: 16 }, multiPv: 1, hashMb: 16, threads: 1 });
    const byTime = policyKey({ limit: { movetime: 16 }, multiPv: 1, hashMb: 16, threads: 1 });

    
    expect(byDepth).toBe('d16|p1|h16|t1');
    expect(byTime).toBe('t16|p1|h16|t1');
  });
});

describe('Политика поиска: значения', () => {
  it('судейская политика и GUESS считают одной глубиной', () => {
    const verdictDepth = depthOf(VERDICT_POLICY);
    const guessDepth = depthOf(GUESS_POLICY);

    expect(verdictDepth).toBe(18);
    expect(guessDepth).toBe(18);
    
    expect(guessDepth).toBe(verdictDepth);
  });

  it('политика анализатора собирается из настроек панели', () => {
    
    const policy = analysisPolicy({ movetimeMs: 5000, multiPv: 3, hashMb: 64, threads: 4 });

    
    expect(policy).toEqual({ limit: { movetime: 5000 }, multiPv: 3, hashMb: 64, threads: 4 });
    expect(depthOf(policy)).toBeNull();
    
    expect(policyKey(policy)).not.toBe(policyKey(VERDICT_POLICY));
  });

  it('без явных потоков берётся дефолт по устройству', () => {
    
    const policy = analysisPolicy({ movetimeMs: 1000, multiPv: 1, hashMb: 16 });

    
    expect(policy.threads).toBe(ENGINE_DEFAULT_THREADS);
  });

  it('суд считает одним потоком: потоки — настройка панели, а не суда', () => {
    
    expect(VERDICT_POLICY.threads).toBe(1);
    expect(GUESS_POLICY.threads).toBe(1);
    expect(policyKey(VERDICT_POLICY)).toContain('|t1');
  });
});
