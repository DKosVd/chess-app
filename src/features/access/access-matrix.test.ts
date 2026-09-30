import { describe, expect, it } from 'vitest';
import type { Tier } from '@/api/auth';
import { APP_ROUTES } from '@/app-routes';
import { canAccess, isRouteAllowed, navItemsOf } from './access';
import { ACCESS } from './constants';



const TIERS: readonly Tier[] = ['FREE', 'LITE', 'PRO'];

const PAID_ROUTES = ['/review', '/review/:positionId', '/training-room/challenge'] as const;


function allowed(path: string, tier: Tier | null): boolean {
  const entry = APP_ROUTES.find((route) => route.path === path);
  if (!entry) throw new Error(`Маршрут не найден в таблице: ${path}`);
  return isRouteAllowed(entry, (feature) => canAccess(tier, feature));
}

describe('Доступ: матрица тир × маршрут', () => {
  it('платные маршруты закрыты FREE и открыты LITE/PRO', () => {
    for (const path of PAID_ROUTES) {
      expect(allowed(path, 'FREE'), `${path}: FREE`).toBe(false);
      expect(allowed(path, 'LITE'), `${path}: LITE`).toBe(true);
      expect(allowed(path, 'PRO'), `${path}: PRO`).toBe(true);
    }
  });

  it('общие маршруты открыты всем тирам', () => {
    for (const path of [
      '/',
      '/training-room',
      
      '/challenge',
      '/analysis',
      '/catalog',
      '/stats',
      '/settings',
      '/billing',
    ]) {
      for (const tier of TIERS) expect(allowed(path, tier), `${path}: ${tier}`).toBe(true);
    }
  });

  it('тир неизвестен — открыты только общие маршруты (платное не мигает)', () => {
    for (const entry of APP_ROUTES) {
      const open = isRouteAllowed(entry, (feature) => canAccess(null, feature));
      expect(open, entry.path).toBe(entry.feature === undefined);
    }
  });

  it('ни один маршрут не открыт только PRO — пока тарифы LITE и PRO равны', () => {
    
    const liteOnlyOrProOnly = APP_ROUTES.filter((entry) => {
      const forLite = isRouteAllowed(entry, (feature) => canAccess('LITE', feature));
      const forPro = isRouteAllowed(entry, (feature) => canAccess('PRO', feature));
      return forLite !== forPro;
    });

    
    expect(liteOnlyOrProOnly).toEqual([]);
  });

  it('меню собирается из той же таблицы: платные пункты скрыты от FREE', () => {
    
    const forFree = navItemsOf(APP_ROUTES, (feature) => canAccess('FREE', feature));
    const forLite = navItemsOf(APP_ROUTES, (feature) => canAccess('LITE', feature));

    
    expect(forFree.map((item) => item.id)).toEqual([
      'home',
      'training',
      'analysis',
      'playground',
      'catalog',
      'billing',
      'stats',
      'settings',
    ]);
    expect(forLite.map((item) => item.id)).toEqual([
      'home',
      'training',
      'analysis',
      'playground',
      'catalog',
      'review',
      'billing',
      'stats',
      'settings',
    ]);
  });

  it('челлендж — подпункт тренинг-рума рядом с дриллами и пазлами', () => {
    
    const trainingOf = (tier: Tier) =>
      navItemsOf(APP_ROUTES, (feature) => canAccess(tier, feature))
        .find((item) => item.id === 'training')
        ?.children?.map((child) => child.id);

    
    expect(trainingOf('FREE')).toEqual(['trainDrills', 'trainPuzzles']);
    expect(trainingOf('LITE')).toEqual(['trainDrills', 'trainPuzzles', 'trainChallenge']);
    
    const challenge = APP_ROUTES.find((entry) => entry.nav?.id === 'training')?.nav?.children?.find(
      (child) => child.id === 'trainChallenge',
    );
    expect(challenge?.href).toBe('/training-room/challenge');
  });

  it('каждый маршрут с фичей ссылается на существующую фичу карты прав', () => {
    
    const used = APP_ROUTES.map((entry) => entry.feature).filter(
      (feature) => feature !== undefined,
    );

    
    expect(used.length).toBeGreaterThan(0);
    for (const feature of used) expect(Object.keys(ACCESS)).toContain(feature);
  });
});
