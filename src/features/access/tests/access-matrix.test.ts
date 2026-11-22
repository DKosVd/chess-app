import { describe, expect, it } from 'vitest';
import { APP_ROUTES } from '@/app-routes';
import { canAccess, navItemsOf } from '@/features/access/utils/access';
import { ACCESS } from '@/features/access/constants';



describe('Доступ: матрица тир × раздел', () => {
  it('меню — полное оглавление: состав и метки не зависят от тира', () => {
    
    const items = navItemsOf(APP_ROUTES);

    
    
    
    expect(items.map((item) => item.id)).toEqual([
      'home',
      'events',
      'training',
      'analysis',
      'gameReview',
      'editor',
      'playground',
      'catalog',
      'studies',
      'review',
      'stats',
      'feedback',
    ]);
    for (const item of items) expect(item).not.toHaveProperty('locked');
  });

  it('челлендж — подпункт тренинг-рума рядом с дриллами и пазлами', () => {
    
    const children = navItemsOf(APP_ROUTES).find((item) => item.id === 'training')?.children;

    
    
    
    expect(children?.map((child) => child.id)).toEqual([
      'trainDrills',
      'trainMasterMoves',
      'trainPuzzles',
      'trainChallenge',
    ]);
    for (const child of children ?? []) expect(child).not.toHaveProperty('locked');

    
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
