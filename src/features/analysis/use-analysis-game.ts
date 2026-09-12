import { useCallback } from 'react';
import type { BoardInput } from '@/features/board/use-board-input';
import { useBoardInput } from '@/features/board/use-board-input';
import { useAnalysisTree, type AnalysisTreeState } from './use-analysis-tree';


export type AnalysisGame = AnalysisTreeState & {
  
  input: BoardInput;
};

export function useAnalysisGame(
  initialFen: string,
  initialMoves: readonly string[] = [],
): AnalysisGame {
  const line = useAnalysisTree(initialFen, initialMoves);
  const { fen, playUci } = line;

  const onMove = useCallback(
    (from: string, to: string, promotion?: string): boolean =>
      playUci(`${from}${to}${promotion ?? ''}`),
    [playUci],
  );

  const input = useBoardInput({ fen, onMove });

  return { ...line, input };
}
