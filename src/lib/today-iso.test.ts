import { describe, expect, it } from 'vitest';
import { todayIsoDate } from './today-iso';


describe('Сегодняшняя дата', () => {
  it('печатает локальные части даты, а не UTC-сутки', () => {
    
    expect(todayIsoDate(new Date(2026, 8, 17, 0, 30))).toBe('2026-09-17');
  });

  it('дополняет месяц и день нулём', () => {
    expect(todayIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(todayIsoDate(new Date(2026, 11, 31))).toBe('2026-12-31');
  });
});
