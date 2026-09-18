import { act, renderHook } from '@testing-library/react';
import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import type { Position } from '@/api/session';
import { usePositionSolver } from './position-solver';



const START_FEN = DEFAULT_POSITION;


const TWO_STEP: Position = {
  id: 'test-two-step',
  fen: START_FEN,
  sideToMove: 'w',
  category: 'TACTICS',
  topic: 'Тест',
  editorialRating: 1200,
  questionTitle: 'Два хода',
  solution: {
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
  status: 'PUBLISHED',
};


function solverOf(position: Position = TWO_STEP) {
  const onFinish = vi.fn();
  const view = renderHook(() => usePositionSolver(position, onFinish));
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
    
    const { result } = solverOf();

    
    act(() => {
      result.current.makeMove('d2', 'd4');
    });

    
    expect(result.current.feedback).toBe('idle');
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['d4', 'e5']);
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

    
    expect(firstHint).toBe('e2');
    expect(result.current.pieceHint).toBe('e2');

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });

    
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED_WITH_HELP',
      hintPieceUsed: true,
      hintMoveUsed: false,
      attemptCount: 2,
      hadError: false,
    });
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
