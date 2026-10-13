import { describe, expect, it } from 'vitest';
import type { Tier } from '@/api/auth';
import { BILLING_TRIAL_DAYS } from '@/constants';
import { canAccess, limitOf } from '@/features/access/utils/access';
import { ACCESS, LIMITS } from '@/features/access/constants';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import {
  COMPARISON_FEATURES,
  COMPARISON_TIERS,
  planCell,
  PLAN_COMPARISON,
  PLAN_CONDITIONS,
  PLAN_LIMITS_NOTE,
} from '@/features/billing/utils/plan-comparison';



describe('Тарифы: ячейка сравнения', () => {
  it('выводится из карты прав, а не из своего списка', () => {
    
    for (const tier of COMPARISON_TIERS) {
      for (const feature of COMPARISON_FEATURES) {
        const cell = planCell(tier, feature);
        if (!canAccess(tier, feature)) expect(cell).toBe('no');
        else expect(cell).not.toBe('no');
      }
    }
  });

  it('каталог у FREE — «с лимитом», а не «закрыто»: он открыт всем тирам', () => {
    
    expect(planCell('FREE', 'catalog')).toBe('limits');
    expect(planCell('LITE', 'catalog')).toBe('yes');
    expect(Number.isFinite(limitOf('FREE', 'catalogIdeas'))).toBe(true);
    expect(Number.isFinite(limitOf('LITE', 'catalogIdeas'))).toBe(false);
  });

  it('платное у FREE закрыто, у LITE и PRO открыто', () => {
    
    expect(planCell('FREE', 'review')).toBe('no');
    expect(planCell('LITE', 'review')).toBe('yes');
    expect(planCell('FREE', 'challenge')).toBe('no');
    expect(planCell('PRO', 'challenge')).toBe('yes');
    expect(planCell('FREE', 'training')).toBe('yes');
  });
});

describe('Тарифы: строки сравнения', () => {
  it('покрывают все подписи и колонки: строк ровно столько, сколько подписей', () => {
    
    expect(PLAN_COMPARISON.map((row) => row.feature).sort()).toEqual(
      Object.keys(STR.billing.features).sort(),
    );
    for (const row of PLAN_COMPARISON) {
      expect(row.label).toBeTruthy();
      expect(Object.keys(row.cells).sort()).toEqual([...COMPARISON_TIERS].sort());
    }
  });

  it('строки сравнения — все ключи карты прав, кроме внутренних', () => {
    
    for (const feature of COMPARISON_FEATURES) expect(feature in ACCESS).toBe(true);
  });

  it('возможности вне сравнения тоже отвечают по карте прав', () => {
    
    
    expect(planCell('FREE', 'plan')).toBe('no');
    expect(planCell('LITE', 'plan')).toBe('yes');
    expect(planCell('FREE', 'premiumCourse')).toBe('no');
    expect(planCell('LITE', 'premiumCourse')).toBe('yes');
    expect(planCell('FREE', 'profile')).toBe('yes');
  });

  it('сноска называет лимит числом из карты прав', () => {
    
    expect(PLAN_LIMITS_NOTE).not.toBeNull();
    for (const value of Object.values(LIMITS)) {
      expect(PLAN_LIMITS_NOTE).toContain(String(value));
    }
    
    expect(Object.keys(STR.billing.limitForms).sort()).toEqual(Object.keys(LIMITS).sort());
  });

  it('условия перечисляют пробный срок и его длину словами', () => {
    
    const conditions = PLAN_CONDITIONS;

    
    expect(conditions).toHaveLength(4);
    const trial = conditions.find((line) => line.includes(String(BILLING_TRIAL_DAYS)));
    expect(trial).toBeDefined();
    expect(trial).toContain(pluralForm(BILLING_TRIAL_DAYS, STR.billing.dayForms));
    
    expect(pluralForm(1, STR.billing.dayForms)).toBe(STR.billing.dayForms.one);
    expect(pluralForm(3, STR.billing.dayForms)).toBe(STR.billing.dayForms.few);
  });
});

describe('Тарифы: тиры сравнения', () => {
  it('в сравнении ровно три плана: бесплатный и два платных', () => {
    
    expect(COMPARISON_TIERS).toEqual<Tier[]>(['FREE', 'LITE', 'PRO']);
  });
});
