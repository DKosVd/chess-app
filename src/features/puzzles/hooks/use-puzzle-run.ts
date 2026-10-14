import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { puzzlesApi, type PuzzleCompleteResponse } from '@/api/puzzles';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';
import { AUTO_NEXT_MS, type PuzzlePool } from '@/features/puzzles/constants';
import { usePuzzleAutoNext } from './puzzle-auto-next-store';
import { nextPuzzleQueryOptions, puzzleKeys } from '@/features/puzzles/api/queries';


export function isHintedAttempt(attempt: SolvedAttempt): boolean {
  return attempt.hintPieceUsed || attempt.hintMoveUsed;
}


export function isErroredAttempt(attempt: SolvedAttempt): boolean {
  return attempt.result === 'SOLVED_AFTER_ERROR';
}


export function isPuzzleWin(attempt: SolvedAttempt): boolean {
  return attempt.result === 'SOLVED';
}


export function usePuzzleRun(pool: PuzzlePool) {
  const [round, setRound] = useState(0);
  const [outcome, setOutcome] = useState<PuzzleCompleteResponse | null>(null);
  const [lastWin, setLastWin] = useState<boolean | null>(null);
  
  const [lastHinted, setLastHinted] = useState(false);
  
  const [lastErrored, setLastErrored] = useState(false);
  const queryClient = useQueryClient();
  
  const autoNext = usePuzzleAutoNext();

  const next = useQuery(nextPuzzleQueryOptions(pool, round));

  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ puzzleId, win }: { puzzleId: string; win: boolean }) =>
      puzzlesApi.complete(puzzleId, win),
    onSuccess: (data) => {
      
      if (data.applied) {
        const profile = useProfileStore.getState();
        profile.patchPuzzleRating(data.puzzleRating);
        
        
        if (data.ratingTag && data.tagRating != null) {
          profile.patchPuzzleTagRating(data.ratingKind, data.ratingTag, data.tagRating);
        }
        void queryClient.invalidateQueries({ queryKey: puzzleKeys.catalog() });
      }
      setOutcome(data);
    },
  });

  const puzzleId = next.data?.puzzleId ?? null;

  const send = useCallback(
    (win: boolean, hinted: boolean, errored: boolean) => {
      if (!puzzleId) return;
      setLastWin(win);
      setLastHinted(hinted);
      setLastErrored(errored);
      mutate({ puzzleId, win });
    },
    [puzzleId, mutate],
  );

  const submit = useCallback(
    (attempt: SolvedAttempt) =>
      send(isPuzzleWin(attempt), isHintedAttempt(attempt), isErroredAttempt(attempt)),
    [send],
  );

  const retry = useCallback(() => {
    if (lastWin !== null) send(lastWin, lastHinted, lastErrored);
  }, [lastWin, lastHinted, lastErrored, send]);

  const nextPuzzle = useCallback(() => {
    setRound((value) => value + 1);
    setOutcome(null);
    setLastWin(null);
    setLastHinted(false);
    setLastErrored(false);
  }, []);

  
  useEffect(() => {
    if (!autoNext || !outcome || isError) return;
    const timer = window.setTimeout(nextPuzzle, AUTO_NEXT_MS);
    return () => window.clearTimeout(timer);
  }, [autoNext, outcome, isError, nextPuzzle]);

  return {
    
    loading: next.isPending,
    
    error: next.isError ? next.error : null,
    
    emptyPool: next.error instanceof ApiError && next.error.status === HTTP_STATUS.NOT_FOUND,
    card: next.data ?? null,
    reload: next.refetch,
    outcome,
    
    hinted: lastHinted,
    
    errored: lastErrored,
    sending: isPending,
    sendError: isError,
    submit,
    retry,
    nextPuzzle,
  };
}
