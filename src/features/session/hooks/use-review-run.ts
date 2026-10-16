import { useCallback, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { sessionApi } from '@/api/session';
import { reviewApi } from '@/api/review';
import type { Session, SessionAttempt } from '@/api/session';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { sessionQueryOptions } from '@/features/session/api/queries';
import { type SolvedAttempt } from '@/features/session/utils/position-solver';
import { progressKeys } from '@/features/progress/api/queries';
import { reviewKeys } from '@/features/review/api/queries';
import { STR } from '@/ui/strings';


function queueOf(session: Session | null): string[] {
  return session?.positionIds ?? [];
}

export interface SessionSummary {
  total: number;
  solved: number;
  
  unresolved: number;
}


export function useReviewRun(sessionId: string | null) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const session = useQuery(sessionQueryOptions(sessionId));

  const [index, setIndex] = useState(0);
  
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const indexRef = useRef(0);
  
  const attemptsRef = useRef<SessionAttempt[]>([]);
  
  const lastAttemptRef = useRef<SolvedAttempt | null>(null);
  
  const advanceRef = useRef(false);
  
  const inflightRef = useRef<string | null>(null);
  
  const finishFailedRef = useRef(false);

  const userIdRef = useRef(user?.id);
  userIdRef.current = user?.id;

  const data = session.data ?? null;

  
  const refresh = useCallback(async () => {
    const userId = userIdRef.current;
    if (!userId) return;
    await queryClient.invalidateQueries({ queryKey: reviewKeys.byUser(userId) });
    await queryClient.invalidateQueries({ queryKey: progressKeys.detail(userId) });
  }, [queryClient]);

  
  const finish = useCallback(async () => {
    if (!sessionId) return;
    setSending(true);
    setSendError(null);
    try {
      await sessionApi.complete(sessionId, attemptsRef.current);
      await refresh();
      const total = attemptsRef.current.length;
      const solved = attemptsRef.current.filter((a) => a.result.startsWith('SOLVED')).length;
      
      const unresolved = attemptsRef.current.filter((a) => !a.result.startsWith('SOLVED')).length;
      setSummary({ total, solved, unresolved });
    } catch {
      
      finishFailedRef.current = true;
      setSendError(STR.review.finishError);
    } finally {
      setSending(false);
    }
  }, [sessionId, refresh]);

  
  const advance = useCallback(() => {
    const nextIndex = indexRef.current + 1;
    if (nextIndex < queueOf(data).length) {
      indexRef.current = nextIndex;
      setIndex(nextIndex);
    } else {
      void finish();
    }
  }, [data, finish]);

  const submit = useCallback(
    async (attempt: SolvedAttempt, advanceAfter: boolean) => {
      const positionId = queueOf(data)[indexRef.current];
      if (!positionId || inflightRef.current === positionId) return;
      inflightRef.current = positionId;
      lastAttemptRef.current = attempt;
      advanceRef.current = advanceAfter;
      setSending(true);
      setSendError(null);
      try {
        finishFailedRef.current = false;
        await reviewApi.attempt({ positionId, ...attempt });
        attemptsRef.current = [...attemptsRef.current, { ...attempt, positionId }];
        
        
        if (advanceAfter) advance();
      } catch {
        
        inflightRef.current = null;
        setSendError(STR.review.attemptError);
      } finally {
        setSending(false);
      }
    },
    [advance, data],
  );

  
  const submitRef = useRef<(attempt: SolvedAttempt, advance: boolean) => void>(() => {});
  submitRef.current = (attempt, goNext) => void submit(attempt, goNext);
  const onAttempt = useCallback(
    (attempt: SolvedAttempt) => submitRef.current(attempt, attempt.result === 'SKIPPED'),
    [],
  );
  
  const onRevealSolved = useCallback(
    (closed: SolvedAttempt) => submitRef.current(closed, false),
    [],
  );

  
  const retry = useCallback(() => {
    if (finishFailedRef.current) {
      finishFailedRef.current = false;
      void finish();
      return;
    }
    const attempt = lastAttemptRef.current;
    if (attempt) void submit(attempt, advanceRef.current);
  }, [finish, submit]);

  
  const leave = useCallback(() => {
    void refresh();
  }, [refresh]);

  return {
    
    status: !sessionId
      ? 'missing'
      : session.isPending
        ? 'loading'
        : session.isError
          ? 'missing'
          : 'ready',
    session: data,
    
    queue: queueOf(data),
    index,
    total: queueOf(data).length,
    
    summary,
    
    sending,
    sendError,
    onAttempt,
    onRevealSolved,
    retry,
    advance,
    leave,
  };
}
