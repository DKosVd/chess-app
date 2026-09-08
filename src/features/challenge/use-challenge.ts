import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { challengeApi, type ChallengeAttempt } from '@/api/challenge';
import { ApiError } from '@/lib/api';
import { challengeKeys, challengeTodayQueryOptions } from './queries';

export type ChallengePhase = 'loading' | 'ready' | 'running' | 'finished';


const BETWEEN_PUZZLES_MS = 900;


function readCachedAttempt(raw: string): ChallengeAttempt | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const a = parsed as Record<string, unknown>;
    const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    if (!isNum(a.correct) || !isNum(a.errors) || !isNum(a.timeSpentSeconds)) return null;
    return a as unknown as ChallengeAttempt;
  } catch {
    return null;
  }
}


export function useChallenge(userId: string | undefined) {
  const queryClient = useQueryClient();
  const doneKey = userId ? `challenge.done.${userId}` : null;
  const attemptKey = userId ? `challenge.attempt.${userId}` : null;

  const [phase, setPhase] = useState<ChallengePhase>('loading');
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [errors, setErrors] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const startedAtRef = useRef<number | null>(null);
  const [attempt, setAttempt] = useState<ChallengeAttempt | null>(() => {
    if (!attemptKey) return null;
    try {
      const raw = localStorage.getItem(attemptKey);
      return raw ? readCachedAttempt(raw) : null;
    } catch {
      return null;
    }
  });

  const setQuery = useQuery(challengeTodayQueryOptions(userId));

  const setData = setQuery.data;
  const puzzles = setData?.puzzles ?? [];
  const total = puzzles.length;
  const timeLimit = setData?.timeLimitSeconds ?? 0;
  const setDate = setData?.date ?? null;
  const errorStatus = setQuery.error instanceof ApiError ? setQuery.error.status : undefined;

  
  useEffect(() => {
    if (phase !== 'loading' || !setDate) return;
    let done = false;
    if (doneKey) {
      try {
        done = localStorage.getItem(doneKey) === setDate;
      } catch {
        done = false;
      }
    }
    setPhase(done ? 'finished' : 'ready');
  }, [phase, setDate, doneKey]);

  const submitRef = useRef<(() => void) | null>(null);

  const finishSession = useCallback(async () => {
    if (submitting) return;
    if (!setData) return;
    setSubmitting(true);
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
      const doneDate = result.date || setData.date;
      if (doneKey) {
        try {
          localStorage.setItem(doneKey, doneDate);
        } catch {
          
        }
      }
      if (attemptKey) {
        try {
          localStorage.setItem(
            attemptKey,
            JSON.stringify({ date: doneDate, correct, errors, timeSpentSeconds: spent }),
          );
        } catch {
          
        }
      }
      setPhase('finished');
      
      if (userId) {
        await queryClient.invalidateQueries({
          queryKey: challengeKeys.leaderboard(userId, doneDate),
        });
      }
    } catch {
      
      setPhase('finished');
    } finally {
      setSubmitting(false);
    }
  }, [submitting, setData, timeLimit, correct, errors, doneKey, attemptKey, queryClient, userId]);
  submitRef.current = finishSession;

  const start = useCallback(() => {
    if (!setData) return;
    setIndex(0);
    setCorrect(0);
    setErrors(0);
    startedAtRef.current = Date.now();
    setPhase('running');
  }, [setData]);

  
  
  
  const indexRef = useRef(0);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  
  const onPuzzleDone = useCallback(
    (result: 'correct' | 'wrong') => {
      if (result === 'correct') setCorrect((c) => c + 1);
      else setErrors((e) => e + 1);

      window.setTimeout(() => {
        const next = indexRef.current + 1;
        if (next >= total) {
          void submitRef.current?.();
        } else {
          setIndex(next);
        }
      }, BETWEEN_PUZZLES_MS);
    },
    [total],
  );

  const isLoading = phase === 'loading' && setQuery.isLoading;
  const isError = phase === 'loading' && setQuery.isError;

  
  const expire = useCallback(() => {
    void submitRef.current?.();
  }, []);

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
    submitting,
    attempt,
    start,
    expire,
    onPuzzleDone,
  };
}
