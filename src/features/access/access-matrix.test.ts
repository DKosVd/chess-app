import { describe, expect, it } from 'vitest';
import type { Tier } from '@/api/auth';
import { APP_ROUTES } from '@/app-routes';
import { canAccess, navItemsOf } from './access';
import { ACCESS } from './constants';



describe('Доступ: матрица тир × раздел', () => {
  it('меню — полное оглавление: у FREE те же пункты, но платные помечены', () => {
    
    const forFree = navItemsOf(APP_ROUTES, (feature) => canAccess('FREE', feature));
    const forLite = navItemsOf(APP_ROUTES, (feature) => canAccess('LITE', feature));

    
    const ids = [
      'home',
      'training',
      'analysis',
      'playground',
      'catalog',
      'review',
      'stats',
      'settings',
    ];
    expect(forFree.map((item) => item.id)).toEqual(ids);
    expect(forLite.map((item) => item.id)).toEqual(ids);

    
    expect(forFree.find((item) => item.id === 'review')?.locked).toBe(true);
    expect(forFree.find((item) => item.id === 'analysis')?.locked).toBe(false);
    expect(forLite.find((item) => item.id === 'review')?.locked).toBe(false);
  });

  it('челлендж — подпункт тренинг-рума рядом с дриллами и пазлами', () => {
    
    const trainingOf = (tier: Tier) =>
      navItemsOf(APP_ROUTES, (feature) => canAccess(tier, feature)).find(
        (item) => item.id === 'training',
      )?.children;

    
    expect(trainingOf('FREE')?.map((child) => child.id)).toEqual([
      'trainDrills',
      'trainPuzzles',
      'trainChallenge',
    ]);
    expect(trainingOf('FREE')?.find((child) => child.id === 'trainChallenge')?.locked).toBe(true);
    expect(trainingOf('LITE')?.find((child) => child.id === 'trainChallenge')?.locked).toBe(false);

    
    const challenge = APP_ROUTES.find((entry) => entry.nav?.id === 'training')?.nav?.children?.find(
      (child) => child.id === 'trainChallenge',
    );
    expect(challenge?.href).toBe('/training-room/challenge');
  });

  it('доступ к страницам не зависит от тира: адрес платного раздела открыт FREE', () => {
    
    const paid = APP_ROUTES.filter((entry) => entry.feature !== undefined);

    
    expect(paid.length).toBeGreaterThan(0);
    for (const entry of paid) expect(entry.layout, entry.path).toBe('auth');
  });

  it('ни один маршрут не открыт только PRO — пока тарифы LITE и PRO равны', () => {
    
    const liteOnlyOrProOnly = (Object.keys(ACCESS) as (keyof typeof ACCESS)[]).filter(
      (feature) => canAccess('LITE', feature) !== canAccess('PRO', feature),
    );

    
    expect(liteOnlyOrProOnly).toEqual([]);
  });

  it('каждый маршрут с фичей ссылается на существующую фичу карты прав', () => {
    
    const used = APP_ROUTES.map((entry) => entry.feature).filter(
      (feature) => feature !== undefined,
    );

    
    expect(used.length).toBeGreaterThan(0);
    for (const feature of used) expect(Object.keys(ACCESS)).toContain(feature);
  });
});
