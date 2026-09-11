import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { DrillItem } from '@/api/drills';
import { play } from '@/features/board/chess-utils';
import { useBoardInput } from '@/features/board/use-board-input';
import { useChessGame } from '@/features/board/use-chess-game';
import {
  analyzePosition,
  EngineUnsupportedError,
  isEngineSupported,
  type EngineEval,
} from '@/features/engine/engine-client';
import {
  buildGuessLine,
  EMPTY_GUESS_COUNTERS,
  evalAfterMoveCp,
  isGoodMove,
  nextCounters,
  startFenOf,
  userPlyIndexes,
  type GuessCounters,
} from './guess-moves';

export type GuessStatus = 'ready' | 'analyzing' | 'finished' | 'unsupported' | 'empty';

export interface GuessRun {
  fen: string;
  
  orientation: 'white' | 'black';
  
  playerColor: 'w' | 'b';
  squareStyles: Record<string, CSSProperties>;
  makeDrop: (from: string, to: string, pieceType: string) => boolean;
  selectSquare: (square: string, pieceType: string | null) => void;
  counters: GuessCounters;
  
  totalMoves: number;
  
  moveNumber: number;
  status: GuessStatus;
  
  failed: boolean;
}


function normalizeStartPly(value: number | null | undefined): number {
  if (value == null || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}


export function useGuessRun(
  item: DrillItem,
  onFinish: (counters: GuessCounters) => void,
): GuessRun {
  const plies = useMemo(() => buildGuessLine(item.pgn ?? ''), [item.pgn]);
  const startPly = normalizeStartPly(item.startPly);
  const userPlies = useMemo(() => userPlyIndexes(plies, startPly), [plies, startPly]);
  const totalMoves = userPlies.length;
  
  const playerColor: 'w' | 'b' = useMemo(() => {
    if (item.colorToMove === 'w' || item.colorToMove === 'b') return item.colorToMove;
    return startPly % 2 === 0 ? 'w' : 'b';
  }, [item.colorToMove, startPly]);
  const orientation: 'white' | 'black' = playerColor === 'w' ? 'white' : 'black';

  const game = useChessGame(startFenOf(plies, startPly));
  const [moveIndex, setMoveIndex] = useState(0);
  const [counters, setCounters] = useState<GuessCounters>(EMPTY_GUESS_COUNTERS);
  const [status, setStatus] = useState<GuessStatus>(() => {
    if (!isEngineSupported()) return 'unsupported';
    return totalMoves === 0 ? 'empty' : 'ready';
  });
  const [failed, setFailed] = useState(false);

  
  const cacheRef = useRef(new Map<string, Promise<EngineEval>>());
  
  
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const runIdRef = useRef(0);
  const finishRef = useRef(onFinish);
  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);

  const analyze = useCallback((fen: string): Promise<EngineEval> => {
    const cache = cacheRef.current;
    const cached = cache.get(fen);
    if (cached) return cached;
    const promise = queueRef.current
      .then(() => analyzePosition({ fen }).promise)
      .catch((error: unknown) => {
        
        cache.delete(fen);
        throw error;
      });
    queueRef.current = promise.catch(() => undefined);
    cache.set(fen, promise);
    return promise;
  }, []);

  
  const currentPlyIndex = userPlies[moveIndex];
  const currentFen = game.fen;
  useEffect(() => {
    if (status !== 'ready' || currentPlyIndex === undefined) return;
    analyze(currentFen).catch(() => {
      
    });
  }, [analyze, currentFen, currentPlyIndex, status]);

  const classify = useCallback(
    async (beforeFen: string, playedUci: string, afterPlayerFen: string) => {
      const plyIndex = userPlies[moveIndex];
      const ply = plyIndex === undefined ? null : plies[plyIndex];
      const reply = plyIndex === undefined ? null : (plies[plyIndex + 1] ?? null);
      if (!ply) return;

      const runId = runIdRef.current + 1;
      runIdRef.current = runId;
      setStatus('analyzing');

      try {
        const best = await analyze(beforeFen);
        
        
        const bestUci = best.pv[0] ?? null;
        const bestPosition = bestUci ? play(beforeFen, bestUci) : null;
        const afterBest = bestPosition ? await analyze(bestPosition.fen) : null;

        const afterPlayer = await analyze(afterPlayerFen);
        const same = playedUci === ply.uci;
        const matchesBest = bestUci !== null && playedUci === bestUci;
        const playerMatchesBest = bestUci !== null && ply.uci === bestUci;
        
        const afterGame =
          same || playerMatchesBest || !reply ? afterPlayer : await analyze(reply.fen);
        if (runIdRef.current !== runId) return;

        const bestCp = afterBest ? evalAfterMoveCp(afterBest) : null;
        const result = {
          same,
          
          yourGood: matchesBest ? true : isGoodMove(bestCp, evalAfterMoveCp(afterPlayer)),
          playerGood: playerMatchesBest
            ? true
            : same
              ? matchesBest
                ? true
                : isGoodMove(bestCp, evalAfterMoveCp(afterPlayer))
              : isGoodMove(bestCp, evalAfterMoveCp(afterGame)),
        };

        
        game.setPosition(beforeFen);
        game.play(ply.uci);
        if (reply) game.play(reply.uci);

        const updated = nextCounters(counters, result);
        setCounters(updated);
        setFailed(false);

        const nextIndex = moveIndex + 1;
        if (nextIndex >= totalMoves) {
          setStatus('finished');
          finishRef.current(updated);
        } else {
          setMoveIndex(nextIndex);
          setStatus('ready');
        }
      } catch (error: unknown) {
        if (runIdRef.current !== runId) return;
        
        game.setPosition(beforeFen);
        if (error instanceof EngineUnsupportedError) {
          setStatus('unsupported');
          return;
        }
        setFailed(true);
        setStatus('ready');
      }
    },
    [analyze, counters, game, moveIndex, plies, totalMoves, userPlies],
  );

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (status !== 'ready') return false;
      const uci = `${from}${to}${promotion ?? ''}`;
      if (game.tryMove(uci) === null) return false;

      const beforeFen = game.fen;
      if (!game.play(uci)) return false;
      const afterPlayerFen = game.fen;
      
      void classify(beforeFen, uci, afterPlayerFen);
      return true;
    },
    [classify, game, status],
  );

  const input = useBoardInput({ fen: game.fen, onMove: handleMove });

  return {
    fen: game.fen,
    orientation,
    playerColor,
    squareStyles: input.squareStyles,
    makeDrop: input.makeDrop,
    selectSquare: input.selectSquare,
    counters,
    totalMoves,
    moveNumber: Math.min(moveIndex + 1, Math.max(totalMoves, 1)),
    status,
    failed,
  };
}
