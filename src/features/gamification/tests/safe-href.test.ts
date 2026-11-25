import { describe, expect, it } from 'vitest';
import { questHref, safeInternalHref } from '@/features/gamification/utils/safe-href';
import { ROUTES } from '@/routes';

describe('safeInternalHref', () => {
  it('оставляет внутренний путь', () => {
    expect(safeInternalHref('/plan/task/abc')).toBe('/plan/task/abc');
  });

  it('не пускает внешний хост и javascript-схему', () => {
    expect(safeInternalHref('//evil.example/steal')).toBe(ROUTES.trainingRoom);
    expect(safeInternalHref('javascript:alert(1)')).toBe(ROUTES.trainingRoom);
    expect(safeInternalHref('https://evil.example')).toBe(ROUTES.trainingRoom);
  });

  it('отсутствие адреса (контракт 17) не роняет расчёт', () => {
    expect(safeInternalHref(undefined)).toBe(ROUTES.trainingRoom);
    expect(safeInternalHref(null)).toBe(ROUTES.trainingRoom);
  });
});

describe('questHref: адрес пункта дня без href от сервера', () => {
  it('выводит адрес из кода пункта', () => {
    expect(questHref({ code: 'PLAN' })).toBe(ROUTES.home);
    expect(questHref({ code: 'BOTS' })).toBe(ROUTES.playground);
    expect(questHref({ code: 'CHALLENGE', href: null })).toBe(ROUTES.challenge);
  });

  it('валидный серверный путь главнее словаря, мусорный — нет', () => {
    expect(questHref({ code: 'MASTER', href: '/custom' })).toBe('/custom');
    expect(questHref({ code: 'MASTER', href: 'https://evil.example' })).toBe(
      ROUTES.trainMasterMoves,
    );
  });
});
