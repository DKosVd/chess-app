import { useCallback, useEffect, useRef } from 'react';
import type { BoardInput } from '@/features/board/hooks/use-board-input';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import {
  useAnalysisTree,
  type AnalysisTreeState,
} from '@/features/analysis/hooks/use-analysis-tree';
import { STUDY_START_FEN } from '@/features/studies/constants';
import { createMoveTree, ROOT_NODE_ID, type MoveTree } from '@/lib/move-tree';
import { parsePgn, treeFromPgnNodes, treeToPgn } from '@/lib/pgn';

export type StudyBoardState = AnalysisTreeState & {
  
  input: BoardInput;
};


function treeOf(pgn: string): MoveTree {
  if (pgn.trim()) {
    const parsed = parsePgn(pgn);
    if (parsed.ok && parsed.value.games <= 1 && parsed.value.nodes.length > 0) {
      return treeFromPgnNodes(parsed.value.startFen, parsed.value.nodes);
    }
  }
  return createMoveTree(STUDY_START_FEN);
}


export function useStudyBoard({
  pgn,
  onChangePgn,
}: {
  pgn: string;
  onChangePgn: (pgn: string) => void;
}): StudyBoardState {
  const initialRef = useRef<MoveTree | null>(null);
  initialRef.current ??= treeOf(pgn);

  const line = useAnalysisTree(initialRef.current);
  const { playUci, loadTree } = line;
  
  const emittedRef = useRef(pgn);
  
  const pendingRef = useRef(false);

  useEffect(() => {
    if (pgn === emittedRef.current) return;
    emittedRef.current = pgn;
    loadTree(treeOf(pgn), ROOT_NODE_ID);
  }, [pgn, loadTree]);

  useEffect(() => {
    if (!pendingRef.current) return;
    pendingRef.current = false;
    const text = treeToPgn(line.tree);
    emittedRef.current = text;
    onChangePgn(text);
  }, [line.tree, onChangePgn]);

  const onMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      const played = playUci(`${from}${to}${promotion ?? ''}`);
      if (played) pendingRef.current = true;
      return played;
    },
    [playUci],
  );

  const input = useBoardInput({ fen: line.fen, onMove });

  return { ...line, input };
}
