import { describe, expect, it } from 'vitest';
import { continueTarget } from '@/features/catalog/utils/continue-target';


describe('continueTarget', () => {
  it('остались проходы — новый проход той же линии', () => {
    expect(continueTarget({ done: 1, target: 2, solved: false })).toBe('repeat');
  });

  it('линия выучена — следующая линия', () => {
    expect(continueTarget({ done: 2, target: 2, solved: true })).toBe('next');
  });

  it('настроек нет — «ещё проходить»: уйти с решаемой линии хуже', () => {
    expect(continueTarget(undefined)).toBe('repeat');
  });
});
