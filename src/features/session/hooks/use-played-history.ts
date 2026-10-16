import { useCallback, useMemo, useState } from 'react';
import { play } from '@/features/board/utils/chess-utils';
import { lastMoveOf, lastMoveOfUci, type LastMove } from '@/features/board/utils/move-targets';
import { historyStepId, plyOfStepId, sequenceTokens } from '@/features/board/utils/sequence-tokens';
import type { SolutionNote, SolutionPrefix } from '@/features/board/utils/solution';
import { useHistoryKeyboard } from '@/features/board/hooks/use-history-keyboard';
import type { MoveListToken } from '@/lib/move-tree';
import type { PgnMarkup } from '@/lib/pgn-markup';
import type { MoveRecord } from '@/features/session/utils/position-solver';


export interface PlayedHistory {
  
  fen: string;
  
  viewing: boolean;
  
  tokens: MoveListToken[];
  
  currentId: string | null;
  
  ply?: number | undefined;
  
  lastMove: LastMove | null;
  canPrev: boolean;
  
  canNext: boolean;
  toStart: () => void;
  toPrev: () => void;
  toNext: () => void;
  
  toEnd: () => void;
  
  jumpTo: (nodeId: string) => void;
  
  markup: PgnMarkup | undefined;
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
  
  startFen: string,
  liveFen: string,
  moves: readonly MoveRecord[],
  
  prefix?: SolutionPrefix,
  
  notes?: ReadonlyMap<string, SolutionNote>,
  
  playedCount: number = moves.length,
  
  keys = true,
): PlayedHistory {
  
  const [viewPly, setViewPly] = useState<number | null>(null);
  
  const [viewBranch, setViewBranch] = useState<{
    fen: string;
    id: string;
    uci?: string | undefined;
  } | null>(null);

  
  const all = useMemo<readonly MoveRecord[]>(
    () => (prefix ? [...prefix.moves, ...moves] : moves),
    [prefix, moves],
  );
  
  const from = prefix?.startFen ?? startFen;
  const total = all.length;
  
  const livePly = (prefix?.moves.length ?? 0) + playedCount;

  
  const ply = viewPly === null ? null : Math.min(viewPly, total);

  const tokens = useMemo(
    () =>
      sequenceTokens(
        from,
        
        all,
        
        
        notes ? all.map((move) => notes.get(move.uci)) : undefined,
      ),
    [from, all, notes],
  );
  const fen = useMemo(() => {
    if (viewBranch) return viewBranch.fen;
    return ply === null ? liveFen : fenAfter(from, all, ply);
  }, [viewBranch, ply, liveFen, from, all]);
  const lastMove = useMemo(
    () => (viewBranch ? lastMoveOfUci(viewBranch.uci) : lastMoveOf(all, ply ?? livePly)),
    [viewBranch, all, ply, livePly],
  );

  
  const markup = useMemo(() => {
    if (viewBranch) return undefined;
    const move = ply === null ? all[livePly - 1] : all[ply - 1];
    return move ? notes?.get(move.uci)?.markup : undefined;
  }, [viewBranch, ply, all, notes, livePly]);

  
  const toStart = useCallback(() => {
    setViewBranch(null);
    setViewPly(0);
  }, []);

  
  const toPrev = useCallback(() => {
    setViewBranch(null);
    setViewPly((prev) => Math.max(0, (prev ?? livePly) - 1));
  }, [livePly]);

  
  const toNext = useCallback(() => {
    setViewBranch(null);
    setViewPly((prev) => {
      if (prev === null) return null;
      const next = prev + 1;
      return next >= total ? null : next;
    });
  }, [total]);

  const toEnd = useCallback(() => {
    setViewBranch(null);
    setViewPly(null);
  }, []);

  
  const jumpTo = useCallback(
    (nodeId: string) => {
      const token = tokens.find((item) => item.kind === 'move' && item.nodeId === nodeId);
      if (token?.kind === 'move' && token.fen) {
        setViewBranch({ fen: token.fen, id: token.nodeId, uci: token.uci });
        setViewPly(null);
        return;
      }
      setViewBranch(null);
      const index = plyOfStepId(nodeId);
      if (!Number.isFinite(index)) {
        setViewPly(null);
        return;
      }
      const step = Math.min(Math.max(0, index), total);
      setViewPly(step >= total && livePly === total ? null : step);
    },
    [tokens, total, livePly],
  );

  
  useHistoryKeyboard({ toStart, toPrev, toNext, toEnd }, keys);

  return {
    fen,
    viewing: viewBranch !== null || ply !== null,
    tokens,
    currentId: viewBranch?.id ?? (total > 0 ? historyStepId(ply ?? livePly) : null),
    lastMove,
    
    ply: viewBranch ? undefined : (ply ?? livePly),
    canPrev: viewBranch !== null || (ply ?? livePly) > 0,
    canNext: viewBranch !== null || ply !== null,
    toStart,
    toPrev,
    toNext,
    toEnd,
    jumpTo,
    markup,
  };
}
