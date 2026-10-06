import { describe, expect, it } from 'vitest';
import { formatPgnMarkup, mergePgnMarkup, parsePgnMarkup } from './pgn-markup';



describe('Разметка PGN: разбор', () => {
  it('стрелки и клетки читаются вместе, каждая со своим цветом', () => {
    
    const markup = parsePgnMarkup('Ход коня { [%cal Rd1d4,Ge2e4] [%csl Gf3,Yb2] }');

    
    expect(markup).toEqual({
      arrows: [
        { from: 'd1', to: 'd4', color: 'red' },
        { from: 'e2', to: 'e4', color: 'green' },
      ],
      squares: [
        { square: 'f3', color: 'green' },
        { square: 'b2', color: 'yellow' },
      ],
    });
  });

  it('разметки нет — нет и объекта: пустое значение не притворяется разметкой', () => {
    
    expect(parsePgnMarkup('просто текст хода')).toBeUndefined();
    expect(parsePgnMarkup('[%eval 0.24] [%clk 1:30:54]')).toBeUndefined();
    expect(parsePgnMarkup('')).toBeUndefined();
  });

  it('мусор в разметку не попадает: чужой цвет, чужой формат, обрубки', () => {
    
    const markup = parsePgnMarkup('[%cal Xd1d4,Rzzzz,Rd1zz,Re2] [%csl Zd1,Gg9,G]');

    
    expect(markup).toBeUndefined();
  });

  it('регистр букв не важен, элемент без клетки пропускается', () => {
    
    const markup = parsePgnMarkup('[%cal gh1h8, ] [%csl b,ye5]');

    
    expect(markup).toEqual({
      arrows: [{ from: 'h1', to: 'h8', color: 'green' }],
      squares: [{ square: 'e5', color: 'yellow' }],
    });
  });

  it('несколько блоков одного вида складываются', () => {
    
    const markup = parsePgnMarkup('[%cal Rd1d4] [%cal Gg1f3] [%csl Ye5]');

    
    expect(markup?.arrows.map((arrow) => `${arrow.color}:${arrow.from}${arrow.to}`)).toEqual([
      'red:d1d4',
      'green:g1f3',
    ]);
    expect(markup?.squares).toEqual([{ square: 'e5', color: 'yellow' }]);
  });
});

describe('Разметка PGN: слияние', () => {
  it('два комментария одного хода складываются без повторов', () => {
    
    const first = parsePgnMarkup('[%cal Rd1d4] [%csl Gf3]');
    const second = parsePgnMarkup('[%cal Rd1d4,Ge2e4] [%csl Gf3,Yb2]');

    
    const merged = mergePgnMarkup(first, second);

    
    expect(merged?.arrows).toHaveLength(2);
    expect(merged?.squares).toHaveLength(2);
    expect(merged?.squares[1]).toEqual({ square: 'b2', color: 'yellow' });
  });

  it('пустая разметка не съедает непустую', () => {
    
    const markup = parsePgnMarkup('[%cal Rd1d4]');

    
    expect(mergePgnMarkup(markup, undefined)).toEqual(markup);
    expect(mergePgnMarkup(undefined, markup)).toEqual(markup);
    expect(mergePgnMarkup(undefined, undefined)).toBeUndefined();
  });
});

describe('Разметка PGN: печать', () => {
  it('печатается обратно в комментарий и читается тем же разбором', () => {
    
    const markup = parsePgnMarkup('[%cal Rd1d4,Ge2e4] [%csl Gf3]');
    if (!markup) throw new Error('разметка не разобралась');

    
    const text = formatPgnMarkup(markup);

    
    expect(text).toBe('[%cal Rd1d4,Ge2e4] [%csl Gf3]');
    expect(parsePgnMarkup(text)).toEqual(markup);
  });

  it('печатается только то, что есть: без стрелок — нет их блока', () => {
    
    const squares = parsePgnMarkup('[%csl Yb2]');
    if (!squares) throw new Error('разметка не разобралась');

    
    expect(formatPgnMarkup(squares)).toBe('[%csl Yb2]');
    expect(formatPgnMarkup({ arrows: [], squares: [] })).toBe('');
  });
});
