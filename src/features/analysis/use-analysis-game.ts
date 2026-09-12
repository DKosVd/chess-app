import { useCallback, useMemo, useState } from 'react';
import type { Move } from 'chess.js';
import { play as playOnFen, turnOf, type Side } from '@/features/board/chess-utils';
import type { BoardInput } from '@/features/board/use-board-input';
import { useBoardInput } from '@/features/board/use-board-input';
import { useChessGame } from '@/features/board/use-chess-game';


export interface AnalysisMove {
  
  index: number;
  san: string;
  color: Side;
  
  before: string;
  
  after: string;
}


export interface AnalysisGame {
  
  fen: string;
  
  rootFen: string;
  
  moves: AnalysisMove[];
  
  viewPly: number;
  
  linePly: number;
  
  isViewingPast: boolean;
  
  turn: Side;
  
  input: BoardInput;
  
  loadPosition: (fen: string) => void;
  
  loadLine: (startFen: string, moves: readonly string[]) => void;
  
  playUci: (uci: string) => boolean;
  toStart: () => void;
  toPrev: () => void;
  toNext: () => void;
  toEnd: () => void;
  jumpTo: (ply: number) => void;
}

function toAnalysisMove(move: Move, index: number): AnalysisMove {
  return { index, san: move.san, color: move.color, before: move.before, after: move.after };
}


export function useAnalysisGame(
  initialFen: string,
  initialMoves: readonly string[] = [],
): AnalysisGame {
  const game = useChessGame(initialFen, initialMoves);
  const { play, setPosition, setLine, truncateTo, moveHistory, fen: liveFen } = game;
  
  const [rootFen, setRootFen] = useState(initialFen);
  
  const [pinnedPly, setPinnedPly] = useState<number | null>(null);

  
  const loadPosition = useCallback(
    (fen: string) => {
      setRootFen(fen);
      setPinnedPly(null);
      setPosition(fen);
    },
    [setPosition],
  );

  
  const loadLine = useCallback(
    (startFen: string, moves: readonly string[]) => {
      setRootFen(startFen);
      setPinnedPly(null);
      setLine(startFen, moves);
    },
    [setLine],
  );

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

  const playUci = useCallback(
    (uci: string): boolean => {
      
      
      
      if (!playOnFen(fen, uci)) return false;
      
      if (pinnedPly !== null) truncateTo(pinnedPly);
      const played = play(uci);
      if (played) setPinnedPly(null);
      return played !== null;
    },
    [fen, pinnedPly, play, truncateTo],
  );

  const onMove = useCallback(
    (from: string, to: string, promotion?: string): boolean =>
      playUci(`${from}${to}${promotion ?? ''}`),
    [playUci],
  );

  const input = useBoardInput({ fen, onMove });

  const jumpTo = useCallback((ply: number) => setPinnedPly(ply >= linePly ? null : ply), [linePly]);
  const toStart = useCallback(() => setPinnedPly(0), []);
  const toEnd = useCallback(() => setPinnedPly(null), []);
  
  
  const toPrev = useCallback(
    () => setPinnedPly((prev) => Math.max(0, (prev ?? linePly) - 1)),
    [linePly],
  );
  const toNext = useCallback(
    () =>
      setPinnedPly((prev) => {
        const next = (prev ?? linePly) + 1;
        return next >= linePly ? null : next;
      }),
    [linePly],
  );

  return {
    fen,
    rootFen,
    moves,
    viewPly,
    linePly,
    isViewingPast: viewPly < linePly,
    turn: turnOf(fen),
    input,
    loadPosition,
    loadLine,
    playUci,
    toStart,
    toPrev,
    toNext,
    toEnd,
    jumpTo,
  };
}
