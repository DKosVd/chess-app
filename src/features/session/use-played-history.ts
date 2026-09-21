import { useCallback, useMemo, useState } from 'react';
import { play } from '@/features/board/chess-utils';
import { historyStepId, plyOfStepId, sequenceTokens } from '@/features/board/sequence-tokens';
import type { SolutionLine } from '@/features/board/solution';
import { useHistoryKeyboard } from '@/features/board/use-history-keyboard';
import type { MoveListToken } from '@/lib/move-tree';
import type { MoveRecord } from './position-solver';


export interface PlayedHistory {
  
  fen: string;
  
  viewing: boolean;
  
  tokens: MoveListToken[];
  
  currentId: string | null;
  canPrev: boolean;
  
  canNext: boolean;
  toStart: () => void;
  toPrev: () => void;
  toNext: () => void;
  
  toEnd: () => void;
  
  jumpTo: (nodeId: string) => void;
}


function fenAfter(startFen: string, moves: readonly MoveRecord[], count: number): string {
  let fen = startFen;
  for (const move of moves.slice(0, count)) {
    const next = play(fen, move.uci);
    if (!next) return fen;
    fen = next.fen;
  }
  return fen;
}

export function usePlayedHistory(
  line: SolutionLine,
  liveFen: string,
  moves: readonly MoveRecord[],
): PlayedHistory {
  
  const [viewPly, setViewPly] = useState<number | null>(null);
  const played = moves.length;

  
  const ply = viewPly === null ? null : Math.min(viewPly, played);

  const tokens = useMemo(
    () =>
      sequenceTokens(
        line.fen,
        moves.map((move) => move.san),
      ),
    [line.fen, moves],
  );
  const fen = useMemo(
    () => (ply === null ? liveFen : fenAfter(line.fen, moves, ply)),
    [ply, liveFen, line.fen, moves],
  );

  const toStart = useCallback(() => setViewPly(0), []);

  
  const toPrev = useCallback(() => {
    setViewPly((prev) => Math.max(0, (prev ?? played) - 1));
  }, [played]);

  
  const toNext = useCallback(() => {
    setViewPly((prev) => {
      if (prev === null) return null;
      const next = prev + 1;
      return next >= played ? null : next;
    });
  }, [played]);

  const toEnd = useCallback(() => setViewPly(null), []);

  const jumpTo = useCallback(
    (nodeId: string) => {
      const index = plyOfStepId(nodeId);
      setViewPly(Number.isFinite(index) ? (index >= played ? null : Math.max(0, index)) : null);
    },
    [played],
  );

  
  useHistoryKeyboard({ toStart, toPrev, toNext, toEnd });

  return {
    fen,
    viewing: ply !== null,
    tokens,
    currentId: played > 0 ? historyStepId(ply ?? played) : null,
    canPrev: (ply ?? played) > 0,
    canNext: ply !== null,
    toStart,
    toPrev,
    toNext,
    toEnd,
    jumpTo,
  };
}
