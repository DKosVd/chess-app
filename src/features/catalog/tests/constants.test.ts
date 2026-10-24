import { describe, expect, it } from 'vitest';
import { isAfterLearn } from '@/features/catalog/constants';


describe('Режим самотеста: «после изучения»', () => {
  it('узнаёт значение в разном написании', () => {
    expect(isAfterLearn('AFTER_LEARN')).toBe(true);
    expect(isAfterLearn('after_learn')).toBe(true);
    expect(isAfterLearn('after-learn')).toBe(true);
    expect(isAfterLearn('After Learn')).toBe(true);
  });

  it('«сразу» — не знакомство', () => {
    expect(isAfterLearn('IMMEDIATE')).toBe(false);
    expect(isAfterLearn('immediate')).toBe(false);
  });

  it('неизвестный режим читается как дефолт контракта', () => {
    
    
    expect(isAfterLearn(undefined)).toBe(true);
    expect(isAfterLearn(null)).toBe(true);
  });
});
