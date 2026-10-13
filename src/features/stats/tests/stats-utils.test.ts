import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ACCURACY_GOOD,
  ACCURACY_MISS,
  ACCURACY_TONE_CLASS,
  accuracySign,
  mondayIso,
  shortDate,
} from '@/features/stats/utils/stats-utils';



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

describe('Статистика: оценка точности режима', () => {
  it('пороги — 80 % и 50 %: освоено, середина, промах', () => {
    
    expect(accuracySign(ACCURACY_GOOD)).toBe('good');
    expect(accuracySign(100)).toBe('good');
    expect(accuracySign(ACCURACY_MISS)).toBe('none');
    expect(accuracySign(ACCURACY_GOOD - 1)).toBe('none');
    expect(accuracySign(ACCURACY_MISS - 1)).toBe('miss');
    expect(accuracySign(0)).toBe('miss');
  });

  it('тон — роль палитры, а не оттенок', () => {
    
    expect(ACCURACY_TONE_CLASS.good).toBe('text-good-text');
    expect(ACCURACY_TONE_CLASS.miss).toBe('text-miss-text');
    expect(ACCURACY_TONE_CLASS.none).toBe('text-ink');
  });
});
