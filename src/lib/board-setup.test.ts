import { describe, expect, it } from 'vitest';
import { DEFAULT_POSITION } from 'chess.js';
import {
  EMPTY_SETUP,
  START_FEN,
  START_SETUP,
  SQUARES,
  enPassantOptions,
  fenOfSetup,
  fileIndex,
  rankIndex,
  setupFromFen,
  sideOfPiece,
  squareAt,
  squareOf,
  withCastling,
  withEnPassant,
  withoutCastlingOf,
  withPiece,
  withTurn,
  withoutPiece,
} from './board-setup';

describe('Расстановка: сборка FEN', () => {
  it('начальная расстановка совпадает с позицией chess.js', () => {
    

    
    expect(fenOfSetup(START_SETUP)).toBe(DEFAULT_POSITION);
    expect(START_FEN).toBe(DEFAULT_POSITION);
    expect(Object.keys(START_SETUP.pieces)).toHaveLength(32);
  });

  it('доска без фигур — пустые горизонтали', () => {
    expect(fenOfSetup(EMPTY_SETUP)).toBe('8/8/8/8/8/8/8/8 w - - 0 1');
  });

  it('пустые клетки сжимаются в цифры, фигуры по краям остаются буквами', () => {
    
    const setup = withPiece(withPiece(EMPTY_SETUP, 'a1', 'K'), 'h8', 'k');

    
    expect(fenOfSetup(setup)).toBe('7k/8/8/8/8/8/8/K7 w - - 0 1');
  });

  it('все 64 клетки на месте и без повторов', () => {
    expect(SQUARES).toHaveLength(64);
    expect(new Set(SQUARES).size).toBe(64);
    expect(SQUARES[0]).toBe('a1');
    expect(SQUARES[SQUARES.length - 1]).toBe('h8');
  });
});

describe('Расстановка: разбор FEN', () => {
  it('читает полный FEN и возвращает его же обратно', () => {
    
    const fens = [
      DEFAULT_POSITION,
      '8/8/8/8/8/8/8/8 w - - 0 1',
      '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
      '4k3/8/8/8/8/8/8/4K3 b Kq e3 0 1',
    ];

    
    for (const fen of fens) {
      const setup = setupFromFen(fen);
      if (!setup) throw new Error(`не разобран: ${fen}`);
      expect(fenOfSetup(setup)).toBe(fen);
    }
  });

  it('читает короткую запись: только фигуры или фигуры со стороной хода', () => {
    
    const piecesOnly = setupFromFen('8/8/8/8/8/8/8/8');
    const withSide = setupFromFen('8/8/8/8/8/8/8/8 b');

    
    expect(piecesOnly).toEqual(EMPTY_SETUP);
    expect(withSide?.turn).toBe('b');
    expect(withSide?.enPassant).toBeNull();
  });

  it('читает и позиции, которых не бывает в партии: их и держит редактор', () => {
    
    const setup = setupFromFen('8/8/8/8/8/8/8/8 w Kq e3 0 1');

    
    expect(setup).not.toBeNull();
    expect(setup?.castling).toEqual({ K: true, Q: false, k: false, q: true });
    expect(setup?.enPassant).toBe('e3');
  });

  it('битую структуру не читает', () => {
    
    const broken = [
      '',
      'не фен',
      '8/8/8/8/8/8/8', 
      '8/8/8/8/8/8/8/8/8', 
      '8/8/8/8/8/8/8/7', 
      '8/8/8/8/8/8/8/9', 
      '8/8/8/8/8/8/8/0', 
      '8/8/8/8/8/8/8/x', 
      '8/8/8/8/8/8/8/PPPPPPPPP', 
      '8/8/8/8/8/8/8/8 g - - 0 1', 
      '8/8/8/8/8/8/8/8 w Kx - 0 1', 
      '8/8/8/8/8/8/8/8 w - e4 0 1', 
      '8/8/8/8/8/8/8/8 w - zz 0 1', 
    ];

    
    for (const fen of broken) expect(setupFromFen(fen)).toBeNull();
  });
});

describe('Расстановка: правки и помощники', () => {
  it('правки не меняют исходную расстановку', () => {
    
    const placed = withPiece(EMPTY_SETUP, 'e4', 'P');
    const removed = withoutPiece(placed, 'e4');

    
    expect(EMPTY_SETUP.pieces).toEqual({});
    expect(placed.pieces).toEqual({ e4: 'P' });
    expect(removed.pieces).toEqual({});
  });

  it('смена стороны хода снимает взятие на проходе', () => {
    
    const setup = withEnPassant(START_SETUP, 'e3');

    
    const next = withTurn(setup, 'b');

    
    expect(next.turn).toBe('b');
    expect(next.enPassant).toBeNull();
    expect(setup.enPassant).toBe('e3');
  });

  it('право рокировки выставляется и снимается', () => {
    const setup = withCastling(EMPTY_SETUP, 'K', true);

    expect(setup.castling.K).toBe(true);
    expect(withCastling(setup, 'K', false).castling.K).toBe(false);
    expect(EMPTY_SETUP.castling.K).toBe(false);
  });

  it('право рокировки уходит вместе со своей фигурой', () => {
    
    const start = START_SETUP;

    
    const withoutRook = withoutCastlingOf(start, 'h1', 'R');
    expect(withoutRook.castling).toEqual({ K: false, Q: true, k: true, q: true });

    
    expect(withoutCastlingOf(start, 'e1', 'K').castling).toEqual({
      K: false,
      Q: false,
      k: true,
      q: true,
    });
    expect(withoutCastlingOf(start, 'e8', 'k').castling).toEqual({
      K: true,
      Q: true,
      k: false,
      q: false,
    });

    
    expect(withoutCastlingOf(start, 'e1', 'Q')).toBe(start);

    
    expect(withoutCastlingOf(start, 'd4', 'R')).toBe(start);

    
    expect(withoutCastlingOf(start, 'h1', undefined)).toBe(start);

    
    expect(start.castling.K).toBe(true);
  });

  it('клетки взятия на проходе зависят от стороны хода', () => {
    expect(enPassantOptions('w')).toEqual(['a6', 'b6', 'c6', 'd6', 'e6', 'f6', 'g6', 'h6']);
    expect(enPassantOptions('b')).toHaveLength(8);
    expect(enPassantOptions('b')[0]).toBe('a3');
  });

  it('клетка из строки: читается только настоящая', () => {
    expect(squareOf('e4')).toBe('e4');
    expect(squareOf('e')).toBeNull();
    expect(squareOf('e4x')).toBeNull();
    expect(squareOf('i4')).toBeNull();
    expect(squareOf('e9')).toBeNull();
  });

  it('номера клеток и соседи по доске', () => {
    expect(squareAt(0, 0)).toBe('a1');
    expect(squareAt(7, 7)).toBe('h8');
    expect(squareAt(-1, 0)).toBeNull();
    expect(squareAt(0, 8)).toBeNull();
    expect(fileIndex('e4')).toBe(4);
    expect(rankIndex('e4')).toBe(3);
  });

  it('сторона фигуры — по регистру буквы', () => {
    expect(sideOfPiece('P')).toBe('w');
    expect(sideOfPiece('q')).toBe('b');
  });
});
