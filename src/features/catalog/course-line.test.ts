import { describe, expect, it } from 'vitest';
import { CATALOG_PGN_MAX_CHARS } from './constants';
import { courseLine, traineeSide } from './course-line';



const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const TACTICS_FEN = 'r3k3/8/8/3N4/8/8/8/6K1 w - - 0 1';

describe('Курс: сторона ученика', () => {
  it('цвет курса решает, чьи ходы спрашиваем', () => {
    expect(traineeSide('WHITE', START)).toBe('w');
    expect(traineeSide('BLACK', START)).toBe('b');
  });

  it('«оба цвета» — сторона хода в стартовой позиции', () => {
    expect(traineeSide('BOTH', START)).toBe('w');
    expect(traineeSide('BOTH', '8/8/8/8/8/8/8/k6K b - - 0 1')).toBe('b');
  });
});

describe('Курс: линия из pgn', () => {
  it('режет линию на полуходы и берёт UCI из парсера PGN', () => {
    
    const line = courseLine({ pgn: '1. e4 e5 2. Nf3 Nc6' }, 'WHITE');

    
    expect(line?.fen).toBe(START);
    expect(line?.side).toBe('w');
    expect(line?.plies.map((p) => p.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(line?.plies[0]?.uci).toBe('e2e4');
  });

  it('ключевые ходы — только ходы ученика', () => {
    
    const white = courseLine({ pgn: '1. e4 e5 2. Nf3 Nc6' }, 'WHITE');
    const black = courseLine({ pgn: '1. e4 e5 2. Nf3 Nc6' }, 'BLACK');

    
    expect(white?.plies.map((p) => p.key)).toEqual([true, false, true, false]);
    expect(black?.plies.map((p) => p.key)).toEqual([false, true, false, true]);
  });

  it('старт не со начала партии берётся тегом FEN или полем `fen`', () => {
    
    const byTag = courseLine({ pgn: `[FEN "${TACTICS_FEN}"]\n\n1. Nc7+` }, 'BOTH');
    const byField = courseLine({ pgn: '1. Nc7+', fen: TACTICS_FEN }, 'BOTH');

    
    expect(byTag?.fen).toBe(TACTICS_FEN);
    expect(byField?.fen).toBe(TACTICS_FEN);
    expect(byField?.plies).toEqual([{ san: 'Nc7+', uci: 'd5c7', key: true }]);
  });

  it('превращение в линии не теряет фигуру хода', () => {
    
    const line = courseLine({ pgn: '1. d8=Q+', fen: '8/2KPk3/8/8/8/8/8/8 w - - 0 1' }, 'WHITE');

    
    expect(line?.plies[0]?.uci).toBe('d7d8q');
  });

  it('без линии возвращаем null, а не падаем', () => {
    expect(courseLine({ pgn: '' }, 'WHITE')).toBeNull();
    expect(courseLine({ pgn: 'это не шахматы' }, 'WHITE')).toBeNull();
    
    expect(courseLine({ pgn: '1. Nc7+' }, 'WHITE')).toBeNull();
    
    expect(courseLine({ pgn: '[Event "Пустая линия"]' }, 'WHITE')).toBeNull();
  });

  it('слишком длинный pgn не парсим (защита от зависания рендера)', () => {
    
    const huge = `1. e4 e5 ${'2. Nf3 Nc6 '.repeat(CATALOG_PGN_MAX_CHARS)}`;

    
    expect(huge.length).toBeGreaterThan(CATALOG_PGN_MAX_CHARS);
    expect(courseLine({ pgn: huge }, 'WHITE')).toBeNull();
    expect(courseLine({ pgn: '1. e4 e5 2. Nf3 Nc6' }, 'WHITE')).not.toBeNull();
  });

  it('саб-линии не разворачиваем: тренер ведёт главную', () => {
    
    const line = courseLine({ pgn: '1. e4 (1. d4 d5) e5 2. Nf3' }, 'WHITE');

    
    expect(line?.plies.map((p) => p.san)).toEqual(['e4', 'e5', 'Nf3']);
  });
});
