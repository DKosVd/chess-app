import { describe, expect, it } from 'vitest';
import { analysisPolicy, depthOf, GUESS_POLICY, policyKey, VERDICT_POLICY } from './policy';



describe('Политика поиска: ключ', () => {
  it('одна и та же политика — один ключ', () => {
    expect(policyKey(VERDICT_POLICY)).toBe(policyKey({ ...VERDICT_POLICY }));
  });

  it('глубина, время, варианты и память различимы', () => {
    const base = policyKey(VERDICT_POLICY);

    expect(policyKey({ ...VERDICT_POLICY, limit: { depth: 15 } })).not.toBe(base);
    expect(policyKey({ ...VERDICT_POLICY, limit: { movetime: 5000 } })).not.toBe(base);
    expect(policyKey({ ...VERDICT_POLICY, multiPv: 3 })).not.toBe(base);
    expect(policyKey({ ...VERDICT_POLICY, hashMb: 64 })).not.toBe(base);
  });

  it('вид лимита виден в ключе: глубина и время не путаются', () => {
    
    const byDepth = policyKey({ limit: { depth: 16 }, multiPv: 1, hashMb: 16 });
    const byTime = policyKey({ limit: { movetime: 16 }, multiPv: 1, hashMb: 16 });

    
    expect(byDepth).toBe('d16|p1|h16');
    expect(byTime).toBe('t16|p1|h16');
  });
});

describe('Политика поиска: значения', () => {
  it('судейская политика задана глубиной, GUESS — глубже', () => {
    const verdictDepth = depthOf(VERDICT_POLICY);
    const guessDepth = depthOf(GUESS_POLICY);

    expect(verdictDepth).toBe(16);
    expect(guessDepth).toBe(18);
    
    expect(guessDepth).toBeGreaterThan(verdictDepth ?? 0);
  });

  it('политика анализатора собирается из настроек панели', () => {
    
    const policy = analysisPolicy({ movetimeMs: 5000, multiPv: 3, hashMb: 64 });

    
    expect(policy).toEqual({ limit: { movetime: 5000 }, multiPv: 3, hashMb: 64 });
    expect(depthOf(policy)).toBeNull();
    
    expect(policyKey(policy)).not.toBe(policyKey(VERDICT_POLICY));
  });
});
