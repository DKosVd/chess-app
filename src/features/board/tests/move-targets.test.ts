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


const CAN_CASTLE = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';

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

  it('рокировка подсвечивает и ладью: её тоже можно взять и поставить короля', () => {
    
    const styles = targetSquareStyles(CAN_CASTLE, 'e1');

    
    
    expect(styles.g1).toEqual(targetSquareStyle('move'));
    expect(styles.h1).toEqual(targetSquareStyle('castle'));
    expect(styles.c1).toEqual(targetSquareStyle('move'));
    expect(styles.a1).toEqual(targetSquareStyle('castle'));
    expect(styles.a1?.backgroundColor).toBe('var(--board-active-soft)');
  });

  it('без права рокировки ладья целью не становится', () => {
    
    const noRights = 'r3k2r/8/8/8/8/8/8/R3K2R w - - 0 1';
    const styles = targetSquareStyles(noRights, 'e1');

    expect(styles.h1).toBeUndefined();
    expect(styles.a1).toBeUndefined();
    expect(styles.g1).toBeUndefined();
  });

  it('подсветка не путает ладью на e1 с королём: край — обычная цель', () => {
    
    const rookOnE1 = '4k3/8/8/8/8/8/8/1K2R3 w - - 0 1';

    
    const styles = targetSquareStyles(rookOnE1, 'e1');

    
    
    expect(styles.h1).toEqual(targetSquareStyle('move'));
    expect(styles.g1).toEqual(targetSquareStyle('move'));
  });

  it('стиль рокировки — мягкая заливка, а не точка и не заливка взятия', () => {
    const castle = targetSquareStyle('castle');
    
    
    expect(castle.backgroundColor).toBe('var(--board-active-soft)');
    expect(castle.backgroundImage).toBeUndefined();
    
    expect(castle.backgroundColor).not.toBe(targetSquareStyle('capture').backgroundColor);
  });

  it('на пустой клетке целей нет — подсветка ничего не рисует', () => {
    expect(targetSquareStyles(DEFAULT_POSITION, 'e4')).toEqual({});
  });
});
