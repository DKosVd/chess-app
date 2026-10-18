import { describe, expect, it } from 'vitest';
import {
  baseClockMs,
  formatClock,
  incrementMs,
  otherSide,
  parseTimeControl,
  timeControlLabel,
} from '@/features/playground/utils/clock';


describe('Часы боя: пресет из контракта', () => {
  it('разбирает `MM+SS` в минуты и прибавку', () => {
    
    expect(parseTimeControl('5+10')).toEqual({ minutes: 5, incrementSeconds: 10 });
    expect(parseTimeControl(' 3+0 ')).toEqual({ minutes: 3, incrementSeconds: 0 });
  });

  it('бита́я строка и `null` — часов нет', () => {
    
    expect(parseTimeControl(null)).toBeNull();
    expect(parseTimeControl('')).toBeNull();
    expect(parseTimeControl('5')).toBeNull();
    expect(parseTimeControl('5+')).toBeNull();
    expect(parseTimeControl('быстро')).toBeNull();
    
    expect(parseTimeControl('0+10')).toBeNull();
  });

  it('время и прибавка в миллисекундах — из минут и секунд', () => {
    
    const control = { minutes: 5, incrementSeconds: 10 };

    
    expect(baseClockMs(control)).toBe(300_000);
    expect(incrementMs(control)).toBe(10_000);
    
    expect(timeControlLabel(control)).toBe('5+10');
  });
});

describe('Часы боя: остаток на часах', () => {
  it('больше десяти секунд — минуты и секунды', () => {
    
    expect(formatClock(300_000)).toBe('5:00');
    expect(formatClock(275_400)).toBe('4:35');
    expect(formatClock(10_000)).toBe('0:10');
  });

  it('меньше десяти секунд — с десятыми, без округления до «0:00»', () => {
    
    expect(formatClock(9_400)).toBe('0:09.4');
    expect(formatClock(900)).toBe('0:00.9');
  });

  it('ноль и отрицательный остаток — одинаково ноль', () => {
    
    expect(formatClock(0)).toBe('0:00.0');
    expect(formatClock(-1_000)).toBe('0:00.0');
  });
});

describe('Часы боя: стороны', () => {
  it('противоположная сторона — взаимно обратная', () => {
    
    expect(otherSide('w')).toBe('b');
    expect(otherSide('b')).toBe('w');
  });
});
