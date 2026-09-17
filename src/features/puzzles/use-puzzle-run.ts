import { useCallback, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { puzzlesApi, type PuzzleAngle, type PuzzleCompleteResponse } from '@/api/puzzles';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { useProfileStore } from '@/features/profile/profile-store';
import type { SolvedAttempt } from '@/features/session/position-solver';
import { nextPuzzleQueryOptions } from './queries';


export type PuzzlePhase = 'pick' | 'playing' | 'result';


export function isPuzzleWin(attempt: SolvedAttempt): boolean {
  return attempt.result !== 'SKIPPED';
}


export function usePuzzleRun() {
  
  const [angle, setAngle] = useState<PuzzleAngle | null>(null);
  const [round, setRound] = useState(0);
  const [outcome, setOutcome] = useState<PuzzleCompleteResponse | null>(null);
  const [lastWin, setLastWin] = useState<boolean | null>(null);

  const rating = useProfileStore((state) => state.profile?.puzzleRating ?? null);
  const games = useProfileStore((state) => state.profile?.puzzleGames ?? 0);

  const next = useQuery({
    ...nextPuzzleQueryOptions(angle ?? 'mix', round),
    enabled: angle !== null,
  });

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

  const start = useCallback((picked: PuzzleAngle) => {
    setAngle(picked);
    setRound(0);
    setOutcome(null);
    setLastWin(null);
  }, []);

  const nextPuzzle = useCallback(() => {
    setRound((value) => value + 1);
    setOutcome(null);
    setLastWin(null);
  }, []);

  const pick = useCallback(() => {
    setAngle(null);
    setOutcome(null);
    setLastWin(null);
  }, []);

  const phase: PuzzlePhase = angle === null ? 'pick' : outcome ? 'result' : 'playing';

  return {
    phase,
    rating,
    games,
    
    loading: angle !== null && next.isPending,
    
    error: angle !== null && next.isError ? next.error : null,
    
    emptyPool: next.error instanceof ApiError && next.error.status === HTTP_STATUS.NOT_FOUND,
    card: next.data ?? null,
    reload: next.refetch,
    outcome,
    sending: isPending,
    sendError: isError,
    start,
    pick,
    submit,
    retry,
    nextPuzzle,
  };
}
