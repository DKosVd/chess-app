import { useCallback, useMemo, useState } from 'react';
import type { Move } from 'chess.js';
import type { BoardInput } from '@/features/board/use-board-input';
import { useBoardInput } from '@/features/board/use-board-input';
import { useChessGame } from '@/features/board/use-chess-game';
import type { Side } from '@/features/board/chess-utils';


export interface AnalysisMove {
  
  index: number;
  san: string;
  color: Side;
  
  before: string;
  
  after: string;
}


export interface AnalysisGame {
  
  fen: string;
  
  moves: AnalysisMove[];
  
  viewPly: number;
  
  linePly: number;
  
  isViewingPast: boolean;
  
  input: BoardInput;
  toStart: () => void;
  toPrev: () => void;
  toNext: () => void;
  toEnd: () => void;
  jumpTo: (ply: number) => void;
}

function toAnalysisMove(move: Move, index: number): AnalysisMove {
  return { index, san: move.san, color: move.color, before: move.before, after: move.after };
}


export function useAnalysisGame(rootFen: string): AnalysisGame {
  const game = useChessGame(rootFen);
  const { play, truncateTo, moveHistory, fen: liveFen } = game;
  
  const [pinnedPly, setPinnedPly] = useState<number | null>(null);

  
  
  
  const [rootFenState, setRootFenState] = useState(rootFen);
  if (rootFenState !== rootFen) {
    setRootFenState(rootFen);
    setPinnedPly(null);
  }

  const moves = useMemo(
    () => moveHistory.map((move, index) => toAnalysisMove(move, index)),
    [moveHistory],
  );
  const linePly = moves.length;
  const viewPly = pinnedPly === null ? linePly : Math.min(pinnedPly, linePly);

  const fen = useMemo(() => {
    if (viewPly === linePly) return liveFen;
    return viewPly === 0 ? rootFen : moves[viewPly - 1].after;
  }, [viewPly, linePly, liveFen, moves, rootFen]);

  const onMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      
      if (pinnedPly !== null) truncateTo(pinnedPly);
      const played = play(`${from}${to}${promotion ?? ''}`);
      if (played) setPinnedPly(null);
      return played !== null;
    },
    [pinnedPly, play, truncateTo],
  );

  const input = useBoardInput({ fen, onMove });

  const jumpTo = useCallback((ply: number) => setPinnedPly(ply >= linePly ? null : ply), [linePly]);
  const toStart = useCallback(() => setPinnedPly(0), []);
  const toEnd = useCallback(() => setPinnedPly(null), []);
  const toPrev = useCallback(() => setPinnedPly(Math.max(0, viewPly - 1)), [viewPly]);
  const toNext = useCallback(() => {
    const next = viewPly + 1;
    setPinnedPly(next >= linePly ? null : next);
  }, [viewPly, linePly]);

  return {
    fen,
    moves,
    viewPly,
    linePly,
    isViewingPast: viewPly < linePly,
    input,
    toStart,
    toPrev,
    toNext,
    toEnd,
    jumpTo,
  };
}
