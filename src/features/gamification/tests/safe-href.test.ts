import { describe, expect, it } from 'vitest';
import { safeInternalHref } from '@/features/gamification/utils/safe-href';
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
});
