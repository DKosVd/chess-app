import { describe, expect, it } from 'vitest';
import type { Tier } from '@/api/auth';
import { ACCESS, LIMITS } from '@/features/access/constants';
import {
  canAccess,
  effectiveTier,
  isPremiumVisible,
  limitOf,
  planOf,
  type Subs,
} from '@/features/access/utils/access';



const TIERS: readonly Tier[] = ['FREE', 'LITE', 'PRO'];
const ACTIVE: Subs = { active: true, plan: null };


const PAID_ONLY = ['review', 'challenge', 'plan', 'premiumCourse'] as const;

describe('Доступ: карта прав', () => {
  it('платные фичи открыты LITE и PRO, закрыты FREE (и неизвестному тиру)', () => {
    for (const feature of PAID_ONLY) {
      expect(canAccess('FREE', feature), `${feature}: FREE`).toBe(false);
      expect(canAccess('LITE', feature), `${feature}: LITE`).toBe(true);
      expect(canAccess('PRO', feature), `${feature}: PRO`).toBe(true);
      expect(canAccess(null, feature), `${feature}: тир неизвестен`).toBe(false);
    }
  });

  it('PRO сейчас равен LITE: ни одной фичи, доступной только PRO', () => {
    
    const onlyPro = (Object.keys(ACCESS) as (keyof typeof ACCESS)[]).filter(
      (feature) => canAccess('PRO', feature) && !canAccess('LITE', feature),
    );

    
    expect(onlyPro).toEqual([]);
  });

  it('фичи для всех тиров открыты и FREE (иначе они бы просто не рендерились)', () => {
    for (const feature of [
      'training',
      'drills',
      'analysis',
      'catalog',
      'stats',
      'settings',
      'billing',
    ] as const) {
      expect(canAccess('FREE', feature), feature).toBe(true);
    }
  });
});

describe('Доступ: лимиты и премиум-контент', () => {
  it('лимиты FREE — из карты, у платных ограничений нет', () => {
    expect(limitOf('FREE', 'catalogIdeas')).toBe(LIMITS.catalogIdeas);
    expect(limitOf('FREE', 'catalogGames')).toBe(LIMITS.catalogGames);
    expect(limitOf('LITE', 'catalogIdeas')).toBe(Number.POSITIVE_INFINITY);
    expect(limitOf('PRO', 'catalogGames')).toBe(Number.POSITIVE_INFINITY);
    
    expect(limitOf(null, 'catalogIdeas')).toBe(LIMITS.catalogIdeas);
  });

  it('премиум-курс виден только платным, обычный — всем', () => {
    expect(isPremiumVisible('FREE', true)).toBe(false);
    expect(isPremiumVisible('LITE', true)).toBe(true);
    expect(isPremiumVisible('FREE', false)).toBe(true);
    expect(isPremiumVisible(null, false)).toBe(true);
  });
});

describe('Доступ: подписка', () => {
  it('без живой подписки доступ считается как FREE', () => {
    
    const expired: Subs = { active: false, plan: null };

    
    expect(effectiveTier('LITE', expired)).toBe('FREE');
    expect(effectiveTier('LITE', ACTIVE)).toBe('LITE');
    expect(effectiveTier(null, ACTIVE)).toBeNull();
  });

  it('план для UI: тир из профиля, статус подписки — «нет / пробный / активен»', () => {
    expect(planOf('FREE', ACTIVE, null)).toMatchObject({
      isFree: true,
      isLite: false,
      subscriptionStatus: 'NONE',
    });
    expect(planOf('LITE', ACTIVE, null)).toMatchObject({
      isLite: true,
      paidActive: true,
      subscriptionStatus: 'ACTIVE',
    });
    expect(
      planOf('PRO', ACTIVE, { status: 'TRIALING', tier: 'LITE', trialEndsAt: null }),
    ).toMatchObject({
      isPro: true,
      subscriptionStatus: 'TRIALING',
    });
    
    expect(planOf('LITE', { active: false, plan: null }, null)).toMatchObject({
      tier: 'LITE',
      paidActive: false,
    });
  });
});

describe('Доступ: карта прав покрывает тиры', () => {
  it('у каждой фичи перечислены только известные тиры и хотя бы один', () => {
    for (const [feature, tiers] of Object.entries(ACCESS)) {
      expect(tiers.size, feature).toBeGreaterThan(0);
      for (const tier of tiers) expect(TIERS).toContain(tier);
    }
  });
});
