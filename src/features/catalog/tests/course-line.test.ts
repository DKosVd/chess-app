import { describe, expect, it } from 'vitest';
import { CATALOG_PGN_MAX_CHARS } from '@/features/catalog/constants';
import { courseLine, lineText, traineeSide } from '@/features/catalog/utils/course-line';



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

  it('материал хода едет из pgn: комментарии, значок и оценка NAG', () => {
    
    
    const line = courseLine({ pgn: '{Разбор вилки} 1. e4 $15 {захват центра} e5?!' }, 'WHITE');

    
    expect(line?.plies[0]).toEqual({
      san: 'e4',
      uci: 'e2e4',
      key: true,
      beforeComment: 'Разбор вилки',
      comment: 'захват центра',
      evaluation: '⩱',
    });
    expect(line?.plies[1]).toEqual({ san: 'e5', uci: 'e7e5', key: false, glyph: '?!' });
  });

  it('числовая оценка записи (`[%eval]`) едет с ходом: список печатает её числом', () => {
    
    const line = courseLine({ pgn: '1. e4 { [%eval 0.24] } e5 { [%eval -1.2] }' }, 'WHITE');

    
    expect(line?.plies[0]?.evalCp).toBe(24);
    expect(line?.plies[1]?.evalCp).toBe(-120);
  });

  it('разметка позиции из комментария едет с ходом: стрелки и клетки', () => {
    
    const line = courseLine({ pgn: '1. e4 { [%cal Ge2e4] [%csl Gd4] } e5' }, 'WHITE');

    
    expect(line?.plies[0]?.markup).toEqual({
      arrows: [{ from: 'e2', to: 'e4', color: 'green' }],
      squares: [{ square: 'd4', color: 'green' }],
    });
    expect(line?.plies[1]?.markup).toBeUndefined();
  });

  it('без материала хода лишних полей в полуходе нет', () => {
    
    const line = courseLine({ pgn: '1. e4 e5' }, 'WHITE');

    
    expect(line?.plies[0]).toEqual({ san: 'e4', uci: 'e2e4', key: true });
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

  it('саб-линия едет в ход как альтернатива — для режима «задача»', () => {
    
    
    const line = courseLine({ pgn: '1. e4 (1. d4 d5) e5' }, 'WHITE');

    
    expect(line?.plies[0]?.alternatives).toEqual(['d2d4']);
    expect(line?.plies[1]?.alternatives).toBeUndefined();
  });
});

describe('Курс: читаемый текст линии', () => {
  it('оставляет ходы одной строкой, убирая теги и комментарии', () => {
    
    const text = lineText(
      '[FEN "r3k3/8/8/3N4/8/8/8/6K1 w - - 0 1"]\n\n1. Nc7+ {Вилка: ладья a8 не защищена.}',
    );

    
    expect(text).toBe('1. Nc7+');
  });

  it('схлопывает переносы и лишние пробелы между ходами', () => {
    
    const text = lineText('1. e4\ne5\n\n2. Nf3    Nc6\n');

    
    expect(text).toBe('1. e4 e5 2. Nf3 Nc6');
  });

  it('без ходов отдаёт пустую строку, а не мусор', () => {
    expect(lineText('[Event "Пустая линия"]\n[Site "?"]')).toBe('');
    expect(lineText('')).toBe('');
  });
});
