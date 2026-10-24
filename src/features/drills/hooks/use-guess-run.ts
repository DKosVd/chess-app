import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { DrillColor, DrillItem } from '@/api/drills';
import { play } from '@/features/board/utils/chess-utils';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import {
  lineNotes,
  solutionFromPgn,
  type SolutionNote,
  type SolutionPrefix,
} from '@/features/board/utils/solution';
import {
  analyzePosition,
  EngineUnsupportedError,
  isEngineSupported,
  type EngineEval,
} from '@/features/engine/utils/engine-client';
import { GUESS_DEPTH, GUESS_POLICY } from '@/features/engine/utils/policy';
import { pgnFromSans } from '@/lib/pgn';
import {
  addPlayerGood,
  buildGuessLine,
  EMPTY_GUESS_COUNTERS,
  isGoodMove,
  nextCounters,
  prefixOf,
  startFenOf,
  startPlyOfFen,
  userPlyIndexes,
  type GuessCounters,
  type GuessMoveRecord,
} from '@/features/drills/utils/guess-moves';
import { evalAfterMoveCp, scoreToCp } from '@/lib/eval-score';
import {
  estimateGuessRating,
  type GuessRatingEstimate,
} from '@/features/drills/utils/guess-rating';
import { GUESS_ANALYZE_BUDGET_MS, GUESS_BEAT_MS } from '@/features/drills/constants';
import { guessSide } from '@/features/drills/utils/guess-side';


function beat(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, GUESS_BEAT_MS));
}

export type GuessStatus = 'ready' | 'analyzing' | 'showing' | 'finished' | 'unsupported' | 'empty';


export interface GuessMove {
  san: string;
  color: 'w' | 'b';
  uci: string;
}

export interface GuessRun {
  fen: string;
  
  playerColor: 'w' | 'b';
  squareStyles: Record<string, CSSProperties>;
  makeDrop: (from: string, to: string, pieceType: string) => boolean;
  selectSquare: (square: string, pieceType: string | null) => void;
  counters: GuessCounters;
  
  records: GuessMoveRecord[];
  
  lastMove: GuessMoveRecord | null;
  
  estimate: GuessRatingEstimate | null;
  
  completed: boolean;
  
  startFen: string;
  
  prefix?: SolutionPrefix;
  
  notes: ReadonlyMap<string, SolutionNote> | undefined;
  moves: GuessMove[];
  
  totalMoves: number;
  
  moveNumber: number;
  status: GuessStatus;
  
  failed: boolean;
  
  finish: () => void;
}


function normalizeStartPly(value: number | null | undefined): number {
  if (value == null || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}


export function useGuessRun(
  item: DrillItem,
  onFinish: (counters: GuessCounters) => void,
  
  filter: { player?: string | null; color?: DrillColor | null; fen?: string | null } = {},
): GuessRun {
  const plies = useMemo(() => buildGuessLine(item.pgn ?? ''), [item.pgn]);
  
  const playerColor: 'w' | 'b' = useMemo(
    () => guessSide(item, filter),
    
    [item, filter.player, filter.color],
  );
  
  const startPly = useMemo(() => {
    const fromFen = filter.fen ? startPlyOfFen(plies, filter.fen) : null;
    return fromFen ?? normalizeStartPly(item.startPly);
  }, [plies, filter.fen, item.startPly]);
  
  const prefix = useMemo(() => prefixOf(plies, startPly), [plies, startPly]);
  
  const notes = useMemo(() => {
    const line = solutionFromPgn(item.pgn ?? '');
    return line ? lineNotes(line) : undefined;
  }, [item.pgn]);
  const userPlies = useMemo(
    () => userPlyIndexes(plies, startPly, playerColor),
    [plies, startPly, playerColor],
  );
  const totalMoves = userPlies.length;
  const game = useChessGame(startFenOf(plies, startPly));
  const [moveIndex, setMoveIndex] = useState(0);
  const [counters, setCounters] = useState<GuessCounters>(EMPTY_GUESS_COUNTERS);
  const [records, setRecords] = useState<GuessMoveRecord[]>([]);
  const [status, setStatus] = useState<GuessStatus>(() => {
    if (!isEngineSupported()) return 'unsupported';
    return totalMoves === 0 ? 'empty' : 'ready';
  });
  
  const [completed, setCompleted] = useState(false);
  const [failed, setFailed] = useState(false);

  
  const cacheRef = useRef(new Map<string, Promise<EngineEval>>());
  
  
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const runIdRef = useRef(0);
  
  const finishRequestedRef = useRef(false);
  
  const pendingRef = useRef(0);
  const finishRef = useRef(onFinish);
  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);
  
  
  const sentRef = useRef(false);
  useEffect(() => {
    if (status !== 'finished') return;
    
    finishRequestedRef.current = false;
    if (sentRef.current) return;
    sentRef.current = true;
    finishRef.current(counters);
  }, [counters, status]);

  const analyze = useCallback((fen: string): Promise<EngineEval> => {
    const cache = cacheRef.current;
    const cached = cache.get(fen);
    if (cached) return cached;
    const promise = queueRef.current
      .then(() => {
        const handle = analyzePosition({
          fen,
          limit: GUESS_POLICY.limit,
          multiPv: GUESS_POLICY.multiPv,
          options: { Hash: GUESS_POLICY.hashMb },
        });
        
        const budget = window.setTimeout(() => handle.cancel(), GUESS_ANALYZE_BUDGET_MS);
        return handle.promise.finally(() => window.clearTimeout(budget));
      })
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
      pendingRef.current += 1;

      try {
        
        const root = await analyze(beforeFen);
        const rootCp = root.score ? scoreToCp(root.score) : null;
        const bestUci = root.pv[0] ?? null;

        const afterPlayer = await analyze(afterPlayerFen);
        if (runIdRef.current !== runId) return;
        const same = playedUci === ply.uci;
        const matchesBest = bestUci !== null && playedUci === bestUci;
        const playerMatchesBest = bestUci !== null && ply.uci === bestUci;
        
        
        
        
        
        
        const playerAnalysis: Promise<EngineEval | null> = same
          ? Promise.resolve<EngineEval | null>(afterPlayer)
          : reply
            ? analyze(reply.fen)
            : Promise.resolve(null);

        
        const partial =
          !root.complete ||
          !afterPlayer.complete ||
          root.depth < GUESS_DEPTH ||
          afterPlayer.depth < GUESS_DEPTH;
        const userCp = evalAfterMoveCp(afterPlayer);
        const result = {
          same,
          
          yourGood: matchesBest ? true : isGoodMove(rootCp, userCp),
          
          playerGood: null,
        };

        
        
        
        
        
        
        
        if (!same || reply) setStatus('showing');
        if (!same) {
          await beat();
          if (runIdRef.current !== runId) return;
          
          
          game.revert();
          await beat();
          if (runIdRef.current !== runId) return;
          game.play(ply.uci);
        }
        if (reply) {
          await beat();
          if (runIdRef.current !== runId) return;
          game.play(reply.uci);
        }

        
        const record: GuessMoveRecord = {
          moveNumber: Math.floor(plyIndex / 2) + 1,
          userUci: playedUci,
          userSan: play(beforeFen, playedUci)?.san ?? playedUci,
          playerUci: ply.uci,
          playerSan: ply.san,
          bestUci,
          bestSan: bestUci ? (play(beforeFen, bestUci)?.san ?? null) : null,
          same,
          good: result.yourGood,
          rootCp,
          userCp,
          
          
          beforeFen,
          linePgn:
            plies.length > 0
              ? pgnFromSans(
                  plies[0].fen,
                  plies.slice(0, plyIndex).map((item) => item.san),
                )
              : '',
          
          playerCp: null,
          partial,
          playerPartial: false,
        };

        
        
        setCounters((previous) => nextCounters(previous, result));
        setRecords((previous) => [...previous, record]);
        setFailed(false);

        
        
        
        void playerAnalysis
          .then((afterGame) => {
            
            if (!afterGame) return;
            const playerCp = evalAfterMoveCp(afterGame);
            const playerPartial = !afterGame.complete || afterGame.depth < GUESS_DEPTH;
            const playerGood = playerMatchesBest ? true : isGoodMove(rootCp, playerCp);
            setRecords((previous) =>
              previous.map((item) =>
                item === record ? { ...record, playerCp, playerPartial } : item,
              ),
            );
            setCounters((previous) => addPlayerGood(previous, playerGood));
          })
          .catch(() => {
            
          });

        const nextIndex = moveIndex + 1;
        
        
        if (finishRequestedRef.current) {
          finishRequestedRef.current = false;
          setStatus('finished');
          return;
        }
        if (nextIndex >= totalMoves) {
          
          
          setCompleted(true);
          setStatus('finished');
        } else {
          setMoveIndex(nextIndex);
          setStatus('ready');
        }
      } catch (error: unknown) {
        if (runIdRef.current !== runId) return;
        
        
        
        
        game.revert();
        if (error instanceof EngineUnsupportedError) {
          setStatus('unsupported');
          return;
        }
        
        
        if (finishRequestedRef.current) {
          finishRequestedRef.current = false;
          setStatus('finished');
          return;
        }
        setFailed(true);
        setStatus('ready');
      } finally {
        pendingRef.current -= 1;
        
        
        
        if (pendingRef.current === 0 && finishRequestedRef.current) {
          finishRequestedRef.current = false;
          setStatus('finished');
        }
      }
    },
    [analyze, game, moveIndex, plies, totalMoves, userPlies],
  );

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (status !== 'ready') return false;
      
      
      if (finishRequestedRef.current) return false;
      const uci = `${from}${to}${promotion ?? ''}`;
      if (game.tryMove(uci) === null) return false;

      
      
      
      
      const beforeFen = game.currentFen();
      const played = game.play(uci);
      if (!played) return false;
      const afterPlayerFen = played.after;
      if (afterPlayerFen === beforeFen) {
        
        setFailed(true);
        return false;
      }
      
      void classify(beforeFen, uci, afterPlayerFen);
      return true;
    },
    [classify, game, status],
  );

  const input = useBoardInput({ fen: game.fen, onMove: handleMove });

  
  const playerElo =
    playerColor === 'w' ? (item.game?.whiteElo ?? null) : (item.game?.blackElo ?? null);

  
  const finish = useCallback(() => {
    finishRequestedRef.current = true;
    if (pendingRef.current === 0) setStatus('finished');
  }, []);
  
  const estimate = useMemo(
    () => (status === 'finished' && completed ? estimateGuessRating({ records, playerElo }) : null),
    [completed, playerElo, records, status],
  );

  return {
    fen: game.fen,
    playerColor,
    squareStyles: input.squareStyles,
    makeDrop: input.makeDrop,
    selectSquare: input.selectSquare,
    counters,
    records,
    
    startFen: startFenOf(plies, startPly),
    prefix,
    
    notes,
    moves: game.moveHistory.map((m) => ({
      san: m.san,
      color: m.color,
      uci: `${m.from}${m.to}${m.promotion ?? ''}`,
    })),
    lastMove: records.length > 0 ? records[records.length - 1] : null,
    estimate,
    completed,
    totalMoves,
    moveNumber: Math.min(moveIndex + 1, Math.max(totalMoves, 1)),
    status,
    failed,
    finish,
  };
}
