import { describe, expect, it } from 'vitest';
import { parsePgnMarkup } from '@/lib/pgn-markup';
import { markupArrows, markupSquareStyles } from '@/features/board/utils/markup-styles';



describe('Разметка PGN: стрелки доски', () => {
  it('каждая стрелка становится стрелкой доски со своим цветом', () => {
    
    const markup = parsePgnMarkup('[%cal Rd1d4,Gg1f3]');

    
    const arrows = markupArrows(markup);

    
    expect(arrows).toEqual([
      { startSquare: 'd1', endSquare: 'd4', color: '#882020' },
      { startSquare: 'g1', endSquare: 'f3', color: '#15781b' },
    ]);
  });

  it('разметки нет — нет и стрелок', () => {
    
    expect(markupArrows(undefined)).toEqual([]);
    expect(markupArrows(parsePgnMarkup('[%csl Ge4]'))).toEqual([]);
  });
});

describe('Разметка PGN: кружки в клетках', () => {
  it('клетка получает кружок фоном, а не заливкой: подсветка хода остаётся', () => {
    
    const markup = parsePgnMarkup('[%csl Gf3,Yb2]');

    
    const styles = markupSquareStyles(markup);

    
    
    expect(Object.keys(styles)).toEqual(['f3', 'b2']);
    expect(styles.f3?.backgroundImage).toBe(
      'radial-gradient(circle, #15781bb3 26%, transparent 26%)',
    );
    expect(styles.f3).not.toHaveProperty('backgroundColor');
  });

  it('две пометки одной клетки не накладываются: остаётся первая', () => {
    
    const markup = parsePgnMarkup('[%csl Gf3,Rf3]');

    
    const styles = markupSquareStyles(markup);

    
    expect(Object.keys(styles)).toEqual(['f3']);
    expect(styles.f3?.backgroundImage).toContain('#15781bb3');
  });

  it('разметки нет — нет и стилей: доска не получает пустой карты', () => {
    
    expect(markupSquareStyles(undefined)).toEqual({});
    expect(markupSquareStyles(parsePgnMarkup('[%cal Rd1d4]'))).toEqual({});
  });
});
