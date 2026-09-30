import { afterEach, describe, expect, it, vi } from 'vitest';
import { mondayIso, shortDate } from './stats-utils';



describe('Статистика: утилиты', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('неделя начинается с понедельника в любой день', () => {
    const at = (iso: string) => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(`${iso}T12:00:00`));
      return mondayIso();
    };

    
    expect(at('2026-09-14')).toBe('2026-09-14');
    
    expect(at('2026-09-16')).toBe('2026-09-14');
    
    expect(at('2026-09-20')).toBe('2026-09-14');
    
    expect(at('2026-09-21')).toBe('2026-09-21');
  });

  it('короткая дата — ДД.ММ, а неразобранное значение остаётся читаемым', () => {
    expect(shortDate('2026-09-14')).toBe('14.09');
    expect(shortDate('2026-09-04')).toBe('04.09');
    
    
    expect(shortDate('2026-01-01')).toBe('01.01');
    
    expect(shortDate('2026-99-99')).toBe('99.99');
    
    expect(shortDate('мусор')).toBe('мусор');
  });
});
