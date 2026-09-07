import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { challengeApi, type ChallengeAttempt, type ChallengeSet } from '@/api/challenge';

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

function localDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}


export function useChallenge(userId: string | undefined, groupId: string | undefined) {
  const queryClient = useQueryClient();
  const date = localDate();
  const doneKey = userId ? `challenge.done.${userId}` : null;
  const attemptKey = userId ? `challenge.attempt.${userId}` : null;

  const [phase, setPhase] = useState<ChallengePhase>(
    () => (doneKey && localStorage.getItem(doneKey) === date ? 'finished' : 'loading'),
  );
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

  const setQuery = useQuery<ChallengeSet>({
    queryKey: ['challenge', userId, groupId],
    queryFn: () => challengeApi.today(date, groupId as string),
    enabled: Boolean(userId && groupId),
    staleTime: 30_000,
    retry: false,
  });

  const setData = setQuery.data;
  const puzzles = setData?.puzzles ?? [];
  const total = puzzles.length;
  const timeLimit = setData?.timeLimitSeconds ?? 0;

  
  useEffect(() => {
    if (phase === 'loading' && setQuery.data) {
      setPhase('ready');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setQuery.data, setQuery.isLoading, phase]);

  const submitRef = useRef<(() => void) | null>(null);

  const finishSession = useCallback(
    async () => {
      if (submitting) return;
      if (!setData) return;
      setSubmitting(true);
      const elapsed = startedAtRef.current
        ? Math.round((Date.now() - startedAtRef.current) / 1000)
        : timeLimit;
      const spent = Math.min(Math.max(1, elapsed), timeLimit);
      try {
        const result = await challengeApi.submit({
          setId: setData.id,
          correct,
          errors,
          timeSpentSeconds: spent,
        });
        setAttempt(result);
        if (doneKey) localStorage.setItem(doneKey, date);
        if (attemptKey) localStorage.setItem(attemptKey, JSON.stringify({ correct, errors, timeSpentSeconds: spent }));
        setPhase('finished');
        
        if (userId && groupId) {
          await queryClient.invalidateQueries({
            queryKey: ['challenge', 'leaderboard', userId, groupId],
          });
        }
      } catch {
        
        setPhase('finished');
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, setData, timeLimit, correct, errors, doneKey, attemptKey, date, queryClient, userId, groupId],
  );
  submitRef.current = finishSession;

  const start = useCallback(() => {
    if (!setData) return;
    setIndex(0);
    setCorrect(0);
    setErrors(0);
    startedAtRef.current = Date.now();
    setPhase('running');
  }, [setData]);

  
  const onPuzzleDone = useCallback(
    (result: 'correct' | 'wrong') => {
      if (result === 'correct') setCorrect((c) => c + 1);
      else setErrors((e) => e + 1);

      window.setTimeout(() => {
        setIndex((i) => {
          const next = i + 1;
          if (next >= total) {
            void submitRef.current?.();
            return i;
          }
          return next;
        });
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
