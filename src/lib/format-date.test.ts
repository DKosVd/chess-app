import { describe, expect, it } from 'vitest';
import { longDate } from '@/lib/format-date';


const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

describe('Дата «17 сентября»', () => {
  it('печатает день и месяц по названию', () => {
    expect(longDate('2026-09-17', MONTHS)).toBe('17 сентября');
    expect(longDate('2026-01-01', MONTHS)).toBe('1 января');
    expect(longDate('2026-12-31', MONTHS)).toBe('31 декабря');
  });

  it('не уезжает на день назад из-за часового пояса', () => {
    
    
    expect(longDate('2026-09-17', MONTHS)).toBe('17 сентября');
  });

  it('мусор возвращается как есть, а не превращается в «NaN undefined»', () => {
    expect(longDate('', MONTHS)).toBe('');
    expect(longDate('17.09.2026', MONTHS)).toBe('17.09.2026');
    expect(longDate('2026-13-01', MONTHS)).toBe('2026-13-01');
    expect(longDate('2026-09-99', MONTHS)).toBe('2026-09-99');
  });

  it('без названий месяцев строка не выдумывается', () => {
    expect(longDate('2026-09-17', [])).toBe('2026-09-17');
  });
});
