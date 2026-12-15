import { describe, expect, it } from 'vitest';
import { formatRubles } from './format-price';


describe('formatRubles', () => {
  it('рубли один к одному: 2500 → «2 500 ₽», 1990 → «1 990 ₽»', () => {
    
    expect(formatRubles(2500)).toBe('2\u00A0500\u00A0₽');
    expect(formatRubles(1990)).toBe('1\u00A0990\u00A0₽');
  });

  it('цена подписки: 1299 → «1 299 ₽», 2399 → «2 399 ₽»', () => {
    
    expect(formatRubles(1299)).toBe('1\u00A0299\u00A0₽');
    expect(formatRubles(2399)).toBe('2\u00A0399\u00A0₽');
  });

  it('разряды разделяются неразрывным пробелом, короткая цена — без него', () => {
    
    expect(formatRubles(100)).toBe('100\u00A0₽');
    expect(formatRubles(999)).toBe('999\u00A0₽');
    expect(formatRubles(1000)).toBe('1\u00A0000\u00A0₽');
  });

  it('нет цены (null/undefined/0/отрицательная) → null', () => {
    
    expect(formatRubles(null)).toBeNull();
    expect(formatRubles(undefined)).toBeNull();
    expect(formatRubles(0)).toBeNull();
    expect(formatRubles(-100)).toBeNull();
  });
});
