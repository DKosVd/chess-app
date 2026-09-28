import { describe, expect, it } from 'vitest';
import { APP_ROUTES } from '@/app-routes';
import { ROUTES } from '@/routes';
import { DEFAULT_SKELETON, skeletonOf, type SkeletonEntry } from './skeletons';




function matchesFor(location: string) {
  return (pattern: string) => {
    if (!pattern.includes('/:')) return pattern === location;
    const head = pattern.slice(0, pattern.indexOf('/:'));
    return location.startsWith(`${head}/`);
  };
}

describe('Форма ожидания страницы', () => {
  it('каждый адрес из таблицы получает свою форму', () => {
    
    expect(skeletonOf(APP_ROUTES, matchesFor(ROUTES.stats))).toBe('stats');
    expect(skeletonOf(APP_ROUTES, matchesFor(ROUTES.home))).toBe('home');
    expect(skeletonOf(APP_ROUTES, matchesFor(ROUTES.review))).toBe('review');
    expect(skeletonOf(APP_ROUTES, matchesFor(ROUTES.login))).toBe('login');
    expect(skeletonOf(APP_ROUTES, matchesFor('/analysis'))).toBe('board');
  });

  it('параметрические адреса берут форму своего маршрута', () => {
    
    const theme = ROUTES.theme.replace(':themeId', 'abc');
    expect(skeletonOf(APP_ROUTES, matchesFor(theme))).toBe('theme');
    expect(skeletonOf(APP_ROUTES, matchesFor('/playground/boss-1'))).toBe('board');
  });

  it('у каждой страницы таблицы есть своя форма ожидания', () => {
    
    const without = APP_ROUTES.filter((entry) => !entry.skeleton).map((entry) => entry.path);
    expect(without).toEqual([]);
  });

  it('поверхности, которые открываются доской, и ждут доской', () => {
    
    
    
    
    
    const exceptions: string[] = [ROUTES.challenge, ROUTES.trainPick, ROUTES.course, ROUTES.theme];
    const boards = APP_ROUTES.filter(
      (entry) => entry.chrome === 'board' && !exceptions.includes(entry.path),
    );

    
    expect(boards.length).toBeGreaterThan(6);
    expect(boards.every((entry) => entry.skeleton === 'board')).toBe(true);
    
    const shapeOf = (path: string) => APP_ROUTES.find((entry) => entry.path === path)?.skeleton;
    expect(shapeOf(ROUTES.challenge)).toBe('challenge');
    expect(shapeOf(ROUTES.trainPick)).toBe('pick');
    expect(shapeOf(ROUTES.course)).toBe('course');
    expect(shapeOf(ROUTES.theme)).toBe('theme');
  });

  it('каждая поверхность получает форму по своему первому экрану', () => {
    
    
    const shapeOf = (path: string) => skeletonOf(APP_ROUTES, matchesFor(path));
    expect(shapeOf(ROUTES.trainDrills)).toBe('drills');
    expect(shapeOf(ROUTES.trainPuzzles)).toBe('puzzles');
    expect(shapeOf(ROUTES.drillKind.replace(':kind', 'intuition'))).toBe('drillKind');
    expect(shapeOf(ROUTES.playground)).toBe('playground');
    expect(shapeOf(ROUTES.billing)).toBe('billing');
    expect(shapeOf(ROUTES.profile)).toBe('profile');
    expect(shapeOf(ROUTES.login)).toBe('login');
    expect(shapeOf(ROUTES.register)).toBe('register');
    expect(shapeOf(ROUTES.onboardingFree)).toBe('onboarding');
    
    expect(shapeOf(ROUTES.trainingRoom)).toBe('drills');
  });

  it('незнакомый адрес получает форму по умолчанию', () => {
    
    expect(skeletonOf(APP_ROUTES, matchesFor('/nope'))).toBe(DEFAULT_SKELETON);
    expect(DEFAULT_SKELETON).toBe('home');
  });

  it('первое совпадение в порядке таблицы побеждает', () => {
    
    const entries: SkeletonEntry[] = [
      { path: '/training-room/:id', skeleton: 'board' },
      { path: '/training-room', skeleton: 'drills' },
    ];

    
    expect(skeletonOf(entries, matchesFor('/training-room/abc'))).toBe('board');
    expect(skeletonOf(entries, matchesFor('/training-room'))).toBe('drills');
  });
});
