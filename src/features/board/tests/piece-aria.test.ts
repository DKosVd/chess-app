import { describe, expect, it } from 'vitest';
import { pieceAriaLabel } from '@/features/board/utils/piece-aria';

describe('Имя фигуры для скринридера', () => {
  it('собирает фигуру, цвет и клетку: «Ладья белых, a1»', () => {
    expect(pieceAriaLabel('wR', 'a1')).toBe('Ладья белых, a1');
    expect(pieceAriaLabel('bK', 'e8')).toBe('Король чёрных, e8');
    expect(pieceAriaLabel('wP', 'e4')).toBe('Пешка белых, e4');
    expect(pieceAriaLabel('bQ', 'd8')).toBe('Ферзь чёрных, d8');
  });

  it('называет все шесть фигур обеих сторон', () => {
    const names = ['p', 'n', 'b', 'r', 'q', 'k'].map((type) => pieceAriaLabel(`w${type}`, 'a1'));
    expect(names).toEqual([
      'Пешка белых, a1',
      'Конь белых, a1',
      'Слон белых, a1',
      'Ладья белых, a1',
      'Ферзь белых, a1',
      'Король белых, a1',
    ]);
  });

  it('без понятной фигуры или клетки имени не даёт: «кнопка без имени» была бы обманом', () => {
    expect(pieceAriaLabel(null, 'a1')).toBeNull();
    expect(pieceAriaLabel('', 'a1')).toBeNull();
    expect(pieceAriaLabel('wR', null)).toBeNull();
    expect(pieceAriaLabel('wR', '')).toBeNull();
    
    expect(pieceAriaLabel('wR', 'z9')).toBeNull();
    expect(pieceAriaLabel('R', 'a1')).toBeNull();
    expect(pieceAriaLabel('xR', 'a1')).toBeNull();
  });
});
