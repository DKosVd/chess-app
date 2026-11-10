import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { challengeApi, type ChallengeAttempt } from '@/api/challenge';
import { usePaidAction } from '@/features/access/hooks/use-paid-action';
import { ApiError } from '@/lib/api';
import {
  CHALLENGE_MAX_ERRORS,
  CHALLENGE_TIME_LIMIT_FALLBACK_SECONDS,
  type ChallengeFinishReason,
  type ChallengePuzzleDetail,
  type ChallengePuzzleResult,
} from '@/features/challenge/constants';
import { challengeKeys, challengeTodayQueryOptions } from '@/features/challenge/api/queries';
import type { PuzzleResult } from './use-challenge-puzzle';

export type ChallengePhase = 'loading' | 'ready' | 'running' | 'finished';


const BETWEEN_PUZZLES_MS = 900;


export function useChallenge(userId: string | undefined) {
  const queryClient = useQueryClient();
  
  const paid = usePaidAction('challenge');

  
  const [runPhase, setRunPhase] = useState<'running' | 'finished' | null>(null);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [errors, setErrors] = useState(0);
  const [results, setResults] = useState<ChallengePuzzleResult[]>([]);
  const [reason, setReason] = useState<ChallengeFinishReason | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const startedAtRef = useRef<number | null>(null);
  
  const errorsRef = useRef(0);
  
  const [attempt, setAttempt] = useState<ChallengeAttempt | null>(null);
  
  const [submitFailed, setSubmitFailed] = useState(false);

  const setQuery = useQuery(challengeTodayQueryOptions(userId));

  const setData = setQuery.data;
  const puzzles = setData?.puzzles ?? [];
  const total = puzzles.length;
  
  
  
  const timeLimit = setData?.timeLimitSeconds ?? CHALLENGE_TIME_LIMIT_FALLBACK_SECONDS;
  const setDate = setData?.date ?? null;
  const errorStatus = setQuery.error instanceof ApiError ? setQuery.error.status : undefined;

  
  
  
  const phase: ChallengePhase = runPhase ?? (setDate ? 'ready' : 'loading');

  
  const finishStartedRef = useRef(false);
  const finishRef = useRef<((reason: ChallengeFinishReason) => void) | null>(null);
  
  const totalRef = useRef(total);
  totalRef.current = total;

  
  const refreshLeaderboard = useCallback(
    (date: string) => {
      if (!userId) return;
      void queryClient.invalidateQueries({ queryKey: challengeKeys.leaderboard(userId, date) });
    },
    [queryClient, userId],
  );

  const finishRun = useCallback(
    async (reason: ChallengeFinishReason) => {
      if (finishStartedRef.current) return;
      if (!setData) return;
      finishStartedRef.current = true;
      setReason(reason);
      setSubmitting(true);
      setSubmitFailed(false);
      const elapsed = startedAtRef.current
        ? Math.round((Date.now() - startedAtRef.current) / 1000)
        : timeLimit;
      const spent = Math.min(Math.max(1, elapsed), timeLimit);
      try {
        const result = await challengeApi.submit({
          date: setData.date,
          correct,
          errors,
          timeSpentSeconds: spent,
        });
        setAttempt(result);
        setRunPhase('finished');
        
        refreshLeaderboard(result.date || setData.date);
      } catch {
        
        
        
        setSubmitFailed(true);
        setRunPhase('finished');
      } finally {
        setSubmitting(false);
      }
    },
    [setData, timeLimit, correct, errors, refreshLeaderboard],
  );
  finishRef.current = finishRun;

  
  const retrySubmit = useCallback(() => {
    finishStartedRef.current = false;
    void finishRef.current?.(reason ?? 'end');
  }, [reason]);

  const startRun = useCallback(() => {
    if (!setData) return;
    setIndex(0);
    setCorrect(0);
    setErrors(0);
    errorsRef.current = 0;
    setResults([]);
    setReason(null);
    finishStartedRef.current = false;
    startedAtRef.current = Date.now();
    setRunPhase('running');
  }, [setData]);

  
  const start = useCallback(() => paid.guard(startRun), [paid, startRun]);

  
  const abort = useCallback(() => {
    setRunPhase(null);
    setIndex(0);
    setCorrect(0);
    setErrors(0);
    errorsRef.current = 0;
    setResults([]);
    setReason(null);
    finishStartedRef.current = false;
    startedAtRef.current = null;
  }, []);

  
  
  
  const indexRef = useRef(0);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  
  const advance = useCallback((from: number) => {
    window.setTimeout(() => {
      
      if (finishStartedRef.current) return;
      const next = from + 1;
      if (next >= totalRef.current) finishRef.current?.('end');
      else setIndex(next);
    }, BETWEEN_PUZZLES_MS);
  }, []);

  
  const onPuzzleDone = useCallback(
    (result: PuzzleResult, detail: ChallengePuzzleDetail) => {
      const at = indexRef.current;
      const puzzle = puzzles[at];
      if (puzzle) {
        setResults((prev) => [...prev, { puzzle, number: at + 1, result, ...detail }]);
      }

      if (result === 'correct') {
        setCorrect((c) => c + 1);
        advance(at);
        return;
      }

      
      

      
      
      errorsRef.current = Math.min(errorsRef.current + 1, CHALLENGE_MAX_ERRORS);
      setErrors(errorsRef.current);
      if (errorsRef.current >= CHALLENGE_MAX_ERRORS) {
        window.setTimeout(() => finishRef.current?.('errors'), BETWEEN_PUZZLES_MS);
        return;
      }
      advance(at);
    },
    [puzzles, advance],
  );

  const isLoading = phase === 'loading' && setQuery.isLoading;
  const isError = phase === 'loading' && setQuery.isError;

  
  const expire = useCallback(() => {
    finishRef.current?.('time');
  }, []);

  
  const finish = useCallback(() => {
    finishRef.current?.('manual');
  }, []);

  
  const reload = useCallback(() => {
    void setQuery.refetch();
  }, [setQuery]);

  return {
    phase,
    isLoading,
    isError,
    
    notFound: errorStatus === 404,
    setData,
    puzzles,
    total,
    index,
    correct,
    errors,
    timeLimit,
    
    startedAt: startedAtRef.current,
    submitting,
    attempt,
    
    submitFailed,
    
    results,
    
    reason,
    start,
    abort,
    finish,
    expire,
    reload,
    onPuzzleDone,
    retrySubmit,
  };
}
