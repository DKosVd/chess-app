import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it } from 'vitest';
import {
  lastMoveOf,
  lastMoveOfUci,
  lastMoveSquareStyles,
  targetSquareStyle,
  targetSquareStyles,
} from '@/features/board/utils/move-targets';




const AFTER_E4_D5 = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

describe('Последний ход', () => {
  it('по умолчанию — последний сыгранный, по номеру шага — показанный', () => {
    const moves = [{ uci: 'e2e4' }, { uci: 'e7e5' }, { uci: 'g1f3' }];

    
    expect(lastMoveOf(moves)).toEqual({ from: 'g1', to: 'f3' });
    expect(lastMoveOf(moves, 1)).toEqual({ from: 'e2', to: 'e4' });
    expect(lastMoveOf(moves, 0)).toBeNull();
    
    expect(lastMoveOf(moves, 99)).toEqual({ from: 'g1', to: 'f3' });
  });

  it('превращение читается, битый UCI — нет', () => {
    expect(lastMoveOfUci('e7e8q')).toEqual({ from: 'e7', to: 'e8' });
    expect(lastMoveOfUci('')).toBeNull();
    expect(lastMoveOfUci(null)).toBeNull();
    expect(lastMoveOfUci('e2e')).toBeNull();
  });

  it('стили: обе клетки хода залиты мягким акцентом', () => {
    const style = { backgroundColor: 'var(--board-active-soft)' };
    expect(lastMoveSquareStyles({ from: 'e2', to: 'e4' })).toEqual({ e2: style, e4: style });
    expect(lastMoveSquareStyles(null)).toEqual({});
  });
});

describe('Цели фигуры', () => {
  it('взятие — заливкой, тихий ход — точкой', () => {
    expect(targetSquareStyle('capture').backgroundColor).toBe('var(--board-active)');
    expect(targetSquareStyle('quiet').backgroundImage).toContain('radial-gradient');
    
    expect(targetSquareStyle(undefined).backgroundImage).toContain('radial-gradient');
  });

  it('подсветка при перетаскивании: тихие ходы пешки — точками, взятие — заливкой', () => {
    const quiet = targetSquareStyles(DEFAULT_POSITION, 'e2');
    expect(Object.keys(quiet).sort()).toEqual(['e3', 'e4']);
    expect(quiet.e3?.backgroundImage).toContain('radial-gradient');

    const withCapture = targetSquareStyles(AFTER_E4_D5, 'e4');
    expect(Object.keys(withCapture).sort()).toEqual(['d5', 'e5']);
    expect(withCapture.d5?.backgroundColor).toBe('var(--board-active)');
  });

  it('на пустой клетке целей нет — подсветка ничего не рисует', () => {
    expect(targetSquareStyles(DEFAULT_POSITION, 'e4')).toEqual({});
  });
});
