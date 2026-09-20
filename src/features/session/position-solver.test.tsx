import { act, renderHook } from '@testing-library/react';
import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import type { SolutionLine } from '@/features/board/solution';
import { BOARD_ANIMATION_MS, HINT } from '@/features/board/constants';
import { usePositionSolver } from './position-solver';



const START_FEN = DEFAULT_POSITION;


const TWO_STEP: SolutionLine = {
  fen: START_FEN,
  tree: {
    rootChildren: [
      {
        id: 'n1',
        uciMove: 'e2e4',
        san: 'e4',
        acceptedAlternatives: ['d2d4'],
        replyUci: 'e7e5',
        children: [{ id: 'n2', uciMove: 'g1f3', san: 'Nf3', children: [] }],
      },
    ],
  },
};


function solverOf(line: SolutionLine = TWO_STEP) {
  const onFinish = vi.fn();
  const view = renderHook(() => usePositionSolver(line, onFinish));
  return { onFinish, ...view };
}

describe('Сессия: решение по дереву', () => {
  it('неверный ход играется на доске, а потом доска откатывается назад', () => {
    
    vi.useFakeTimers();
    const { result } = solverOf();

    
    act(() => {
      result.current.makeMove('e2', 'e3');
    });

    
    expect(result.current.feedback).toBe('wrong');
    expect(result.current.fen).not.toBe(START_FEN);
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['e3']);

    
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.fen).toBe(START_FEN);
    expect(result.current.moveHistory).toHaveLength(0);
    expect(result.current.feedback).toBe('idle');
    vi.useRealTimers();
  });

  it('альтернатива из дерева — верный ход, соперник отвечает сам', () => {
    
    vi.useFakeTimers();
    const { result } = solverOf();

    
    act(() => {
      result.current.makeMove('d2', 'd4');
    });

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });

    
    expect(result.current.feedback).toBe('idle');
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['d4', 'e5']);
    vi.useRealTimers();
  });

  it('ответ соперника приходит после хода игрока, а не тем же кадром', () => {
    
    
    vi.useFakeTimers();
    const { result } = solverOf();

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });

    
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['e4']);

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });

    
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['e4', 'e5']);
    vi.useRealTimers();
  });

  it('неверный ход попадает в попытку, а решение продолжается после отката', () => {
    
    vi.useFakeTimers();
    const { result, onFinish } = solverOf();

    
    act(() => {
      result.current.makeDrop('e2', 'e3', 'wP');
    });
    expect(result.current.feedback).toBe('wrong');
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.fen).toBe(START_FEN);
    expect(result.current.moveHistory).toHaveLength(0);

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED_AFTER_ERROR',
      hadError: true,
      wrongMoves: ['e2e3'],
      attemptCount: 3,
      pathNodeIds: ['n1', 'n2'],
      hintPieceUsed: false,
      hintMoveUsed: false,
    });
    vi.useRealTimers();
  });

  it('подсказка берётся один раз и помечает итог', () => {
    
    const { result, onFinish } = solverOf();

    
    act(() => {
      result.current.hintPiece();
    });
    const firstHint = result.current.pieceHint;
    act(() => {
      result.current.hintPiece();
    });

    
    expect(firstHint).toEqual(['d2', 'e2']);
    expect(result.current.pieceHint).toEqual(['d2', 'e2']);

    
    
    expect(result.current.squareStyles['e2']?.backgroundColor).toBe(HINT.piece);
    expect(result.current.squareStyles['e2']?.boxShadow).toBeUndefined();

    
    vi.useFakeTimers();
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });
    vi.useRealTimers();

    
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED_WITH_HELP',
      hintPieceUsed: true,
      hintMoveUsed: false,
      attemptCount: 2,
      hadError: false,
    });
  });

  it('подсказка «фигура» показывает все фигуры с верным ходом — заливкой клетки', () => {
    
    const { result } = solverOf();

    
    act(() => {
      result.current.hintPiece();
    });

    
    expect(result.current.pieceHint).toEqual(['d2', 'e2']);

    
    
    expect(result.current.squareStyles.d2?.backgroundColor).toBe(HINT.piece);
    expect(result.current.squareStyles.e2?.backgroundColor).toBe(HINT.piece);
    expect(result.current.squareStyles.e2?.boxShadow).toBeUndefined();
  });

  it('«показать ход» заливает клетки хода: откуда и куда', () => {
    
    const { result } = solverOf();

    
    act(() => {
      result.current.hintMove();
    });

    
    expect(result.current.squareStyles.e2?.backgroundColor).toBe(HINT.moveFrom);
    expect(result.current.squareStyles.e4?.backgroundColor).toBe(HINT.moveTo);
  });

  it('после хода подсказки сбрасываются — и их можно спросить снова', () => {
    
    const { result, onFinish } = solverOf();
    act(() => {
      result.current.hintPiece();
    });
    act(() => {
      result.current.hintMove();
    });
    expect(result.current.pieceHint).toEqual(['d2', 'e2']);
    expect(result.current.moveHint).toBe('e2e4');

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });

    
    expect(result.current.pieceHint).toEqual([]);
    expect(result.current.moveHint).toBeNull();

    
    act(() => {
      result.current.hintPiece();
    });

    
    expect(result.current.pieceHint).toEqual(['g1']);
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('пропуск завершает позицию ровно один раз', () => {
    
    const { result, onFinish } = solverOf();

    
    act(() => {
      result.current.skip();
    });
    act(() => {
      result.current.skip();
    });

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SKIPPED',
      attemptCount: 0,
      pathNodeIds: [],
    });
  });

  it('после завершения ходы больше не принимаются', () => {
    
    const { result } = solverOf();

    
    act(() => {
      result.current.skip();
    });

    
    expect(result.current.makeMove('e2', 'e4')).toBe(false);
    expect(result.current.fen).toBe(START_FEN);
  });
});
