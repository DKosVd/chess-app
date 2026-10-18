import { describe, expect, it } from 'vitest';
import { ARROW_COLORS } from '@/features/board/constants';
import { arrowOfBookMove } from '@/features/catalog/utils/book-arrow';


describe('Вариации курса: стрелка хода книги', () => {
  it('строит стрелку из UCI', () => {
    
    expect(arrowOfBookMove('e2e4')).toEqual({
      startSquare: 'e2',
      endSquare: 'e4',
      color: ARROW_COLORS.primary,
    });
  });

  it('превращение не меняет стрелку: она про клетки, а не про фигуру', () => {
    
    expect(arrowOfBookMove('e7e8q')).toEqual({
      startSquare: 'e7',
      endSquare: 'e8',
      color: ARROW_COLORS.primary,
    });
  });

  it('регистр и пробелы не важны', () => {
    
    expect(arrowOfBookMove(' E2E4 ')?.endSquare).toBe('e4');
  });

  it('битый ход — без стрелки: «из ниоткуда» хуже, чем ничего', () => {
    
    expect(arrowOfBookMove('')).toBeNull();
    expect(arrowOfBookMove('e2e9')).toBeNull();
    expect(arrowOfBookMove('e2')).toBeNull();
    expect(arrowOfBookMove('O-O')).toBeNull();
  });
});
