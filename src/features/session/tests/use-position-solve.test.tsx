import { act, renderHook } from '@testing-library/react';
import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import type { SolutionLine } from '@/features/board/utils/solution';
import {
  usePositionSolve,
  type PositionSolvePolicy,
} from '@/features/session/hooks/use-position-solve';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';




const ONE_MOVE: SolutionLine = {
  fen: DEFAULT_POSITION,
  tree: {
    rootChildren: [{ id: 'n1', uciMove: 'e2e4', san: 'e4', children: [] }],
  },
};


function solveOf(policy?: PositionSolvePolicy) {
  const onAttempt = vi.fn<(attempt: SolvedAttempt) => void>();
  const view = renderHook(() =>
    usePositionSolve(ONE_MOVE, onAttempt, { engineAfter: false, ...policy }),
  );
  return { onAttempt, ...view };
}

describe('Сессия: лимит подсказок режима', () => {
  it('тема дня: первая подсказка задача ещё считается, вторая открывает решение', () => {
    
    const { result } = solveOf({ freeHints: 1 });

    
    act(() => result.current.hintPiece());

    
    expect(result.current.pieceHint).toEqual(['e2']);
    expect(result.current.hintUsed).toBe(true);
    expect(result.current.revealed).toBe(false);
    expect(result.current.hintsExhausted).toBe(false);

    
    act(() => result.current.hintMove());

    
    expect(result.current.revealed).toBe(true);
    expect(result.current.hintsExhausted).toBe(true);
    expect(result.current.moveHint).toBeNull();
    
    expect(result.current.moveHistory).toHaveLength(0);
  });

  it('режим без лимита: подсказки не открывают решение', () => {
    
    const { result } = solveOf();

    
    act(() => {
      result.current.hintPiece();
      result.current.hintMove();
      result.current.hintWords();
    });

    
    expect(result.current.revealed).toBe(false);
    expect(result.current.hintsExhausted).toBe(false);
    expect(result.current.hintUsed).toBe(true);
  });
});
