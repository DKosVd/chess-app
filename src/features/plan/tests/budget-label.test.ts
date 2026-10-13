import { describe, expect, it } from 'vitest';
import { budgetLabel } from '@/features/plan/utils/budget-label';
import { STR } from '@/ui/strings';


describe('Подпись бюджета времени', () => {
  it('известный код переводится в человеческую строку', () => {
    expect(budgetLabel('M30_45')).toBe(STR.onboarding.budgetOptions.M30_45);
    expect(budgetLabel('M20_30')).toBe(STR.onboarding.budgetOptions.M20_30);
  });

  it('незнакомый код показывается как есть, а не прячется', () => {
    expect(budgetLabel('M120_999')).toBe('M120_999');
  });

  it('пустого бюджета нет — нет и подписи', () => {
    expect(budgetLabel(undefined)).toBeUndefined();
    expect(budgetLabel('')).toBeUndefined();
  });
});
