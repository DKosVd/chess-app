import { describe, expect, it } from 'vitest';
import { DIVIDER_ROW, INNER_ROW, LIST_ROW, MINE_ROW, RANK_ROW } from './list-row';


const hasBorder = (cls: string) => /(^|\s)border(\s|$)/.test(cls);

describe('Строки списков', () => {
  it('строка внутри карточки идёт слоем surface-2 и без рамки', () => {
    
    expect(INNER_ROW).toContain('bg-surface-2');
    expect(hasBorder(INNER_ROW)).toBe(false);
    
    expect(INNER_ROW).toContain('rounded-md');
    expect(INNER_ROW).toContain('px-3 py-2');
  });

  it('строка лидерборда тоже идёт без рамки: оба лидерборда стоят в карточке', () => {
    
    expect(RANK_ROW).toContain('bg-surface-2');
    expect(hasBorder(RANK_ROW)).toBe(false);
    
    expect(RANK_ROW).toContain('grid-cols-[1.75rem_1fr_auto]');
  });

  it('строка-карточка страницы сохраняет рамку и слой поверхности', () => {
    
    expect(LIST_ROW).toContain('bg-surface');
    expect(hasBorder(LIST_ROW)).toBe(true);
  });

  it('строка внутри карточки, разделённая линией, не несёт фона и коробки вокруг', () => {
    
    expect(DIVIDER_ROW).toContain('border-b');
    expect(DIVIDER_ROW).not.toContain('bg-surface');
    expect(hasBorder(DIVIDER_ROW)).toBe(false);
  });

  it('«своя» строка помечена одной и той же подложкой акцента на всех поверхностях', () => {
    
    
    expect(MINE_ROW).toContain('bg-accent-soft');
    expect(hasBorder(MINE_ROW)).toBe(false);
  });
});
