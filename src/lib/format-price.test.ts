import { describe, expect, it } from 'vitest';
import { formatPriceCents } from './format-price';


describe('formatPriceCents', () => {
  it('копейки переводятся в рубли: 1990 → «19,90 ₽»', () => {
    
    expect(formatPriceCents(1990)).toBe('19,90\u00A0₽');
  });

  it('целые рубли показываются без копеек, разряды — через неразрывный пробел', () => {
    
    expect(formatPriceCents(199000)).toBe('1\u00A0990\u00A0₽');
    expect(formatPriceCents(100)).toBe('1\u00A0₽');
  });

  it('дробная цена с копейками сохраняет оба разряда', () => {
    
    expect(formatPriceCents(199050)).toBe('1\u00A0990,50\u00A0₽');
    expect(formatPriceCents(1995)).toBe('19,95\u00A0₽');
  });

  it('нет цены (null/undefined/0/отрицательная) → null', () => {
    
    expect(formatPriceCents(null)).toBeNull();
    expect(formatPriceCents(undefined)).toBeNull();
    expect(formatPriceCents(0)).toBeNull();
    expect(formatPriceCents(-100)).toBeNull();
  });
});
