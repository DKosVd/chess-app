import { renderHook, waitFor } from '@testing-library/react';
import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { DrillItem } from '@/api/drills';
import { useDrillSolver } from '@/features/drills/hooks/use-drill-solver';


vi.mock('@/features/analysis/utils/evaluate-position', () => ({
  evaluatePosition: vi.fn(async (fen: string) => ({
    
    
    score: { kind: 'cp', value: fen === FEN ? 0 : 60 },
    depth: 12,
    pv: [],
    lines: [],
    complete: true,
  })),
}));

vi.mock('@/features/engine/utils/engine-client', () => ({
  isEngineSupported: () => true,
}));


const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const ITEM: DrillItem = {
  id: 'intuition-test',
  kind: 'INTUITION',
  rating: 1500,
  fen: FEN,
  colorToMove: 'w',
  topMove: { san: 'e4', uci: 'e2e4', evaluation: 0 },
};

describe('«Интуиция»: судит потеря движка', () => {
  it('эталонный ход с потерей больше 0.5 — ошибка, эталон не спасает', async () => {
    
    const onAnswer = vi.fn();
    const { result } = renderHook(() => useDrillSolver(ITEM, onAnswer));

    
    act(() => {
      result.current.makeDrop('e2', 'e4', 'wp');
    });

    
    await waitFor(() => expect(result.current.answer).not.toBeNull());
    expect(result.current.playedLossCp).toBe(60);
    expect(result.current.answer).toMatchObject({ correct: false, verdictSource: 'engine' });
    expect(onAnswer).toHaveBeenCalledWith(expect.objectContaining({ correct: false }));
  });
});
