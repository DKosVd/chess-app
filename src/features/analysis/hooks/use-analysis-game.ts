import { useCallback } from 'react';
import type { BoardInput } from '@/features/board/hooks/use-board-input';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import type { MoveTree } from '@/lib/move-tree';
import { useAnalysisTree, type AnalysisTreeState } from './use-analysis-tree';


export type AnalysisGame = AnalysisTreeState & {
  
  input: BoardInput;
};

export function useAnalysisGame(initialTree: MoveTree, initialCurrentId?: string): AnalysisGame {
  const line = useAnalysisTree(initialTree, initialCurrentId);
  const { fen, playUci } = line;

  const onMove = useCallback(
    (from: string, to: string, promotion?: string): boolean =>
      playUci(`${from}${to}${promotion ?? ''}`),
    [playUci],
  );

  const input = useBoardInput({ fen, onMove });

  return { ...line, input };
}
