import { useCallback, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { puzzlesApi, type PuzzleCompleteResponse } from '@/api/puzzles';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { useProfileStore } from '@/features/profile/profile-store';
import type { SolvedAttempt } from '@/features/session/position-solver';
import type { PuzzlePool } from './constants';
import { nextPuzzleQueryOptions } from './queries';


export function isPuzzleWin(attempt: SolvedAttempt): boolean {
  return attempt.result !== 'SKIPPED';
}


export function usePuzzleRun(pool: PuzzlePool) {
  const [round, setRound] = useState(0);
  const [outcome, setOutcome] = useState<PuzzleCompleteResponse | null>(null);
  const [lastWin, setLastWin] = useState<boolean | null>(null);

  const next = useQuery(nextPuzzleQueryOptions(pool, round));

  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ puzzleId, win }: { puzzleId: string; win: boolean }) =>
      puzzlesApi.complete(puzzleId, win),
    onSuccess: (data) => {
      
      if (data.applied) useProfileStore.getState().patchPuzzleRating(data.puzzleRating);
      setOutcome(data);
    },
  });

  const puzzleId = next.data?.puzzleId ?? null;

  const send = useCallback(
    (win: boolean) => {
      if (!puzzleId) return;
      setLastWin(win);
      mutate({ puzzleId, win });
    },
    [puzzleId, mutate],
  );

  const submit = useCallback((attempt: SolvedAttempt) => send(isPuzzleWin(attempt)), [send]);

  const retry = useCallback(() => {
    if (lastWin !== null) send(lastWin);
  }, [lastWin, send]);

  const nextPuzzle = useCallback(() => {
    setRound((value) => value + 1);
    setOutcome(null);
    setLastWin(null);
  }, []);

  return {
    
    loading: next.isPending,
    
    error: next.isError ? next.error : null,
    
    emptyPool: next.error instanceof ApiError && next.error.status === HTTP_STATUS.NOT_FOUND,
    card: next.data ?? null,
    reload: next.refetch,
    outcome,
    sending: isPending,
    sendError: isError,
    submit,
    retry,
    nextPuzzle,
  };
}
