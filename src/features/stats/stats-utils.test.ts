import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDelta, mondayIso, shortDate } from './stats-utils';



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
    
    expect(shortDate('2026-99-99')).toBe('99-99');
    expect(shortDate('мусор')).toBe('');
  });

  it('дельта рейтинга печатается со знаком и округляется', () => {
    expect(formatDelta(12)).toBe('+12');
    expect(formatDelta(12.4)).toBe('+12');
    expect(formatDelta(-3.6)).toBe('-4');
    expect(formatDelta(0)).toBe('0');
    expect(formatDelta(-0.2)).toBe('0');
  });
});
