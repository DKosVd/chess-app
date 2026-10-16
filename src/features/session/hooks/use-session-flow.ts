import { useCallback, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { sessionApi } from '@/api/session';
import { reviewApi } from '@/api/review';
import type { Session, SessionAttempt } from '@/api/session';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { shownSolutionAttempt, type SolvedAttempt } from '@/features/session/utils/position-solver';
import { progressKeys } from '@/features/progress/api/queries';
import { reviewKeys } from '@/features/review/api/queries';
import { STR } from '@/ui/strings';


function queueOf(session: Session | null): string[] {
  return session?.positionIds ?? [];
}

export type FlowPhase = 'picking' | 'starting' | 'running' | 'summary';

export interface SessionSummary {
  total: number;
  solved: number;
  skipped: number;
}


export function useSessionFlow() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<FlowPhase>('picking');
  const [session, setSession] = useState<Session | null>(null);
  const [index, setIndex] = useState(0);
  
  const [startError, setStartError] = useState<string | null>(null);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const sessionRef = useRef<Session | null>(null);
  const indexRef = useRef(0);
  
  const attemptsRef = useRef<SessionAttempt[]>([]);
  
  const lastAttemptRef = useRef<SolvedAttempt | null>(null);
  
  const advanceRef = useRef(false);
  
  const inflightRef = useRef<string | null>(null);

  const userIdRef = useRef(user?.id);
  userIdRef.current = user?.id;

  const startReview = useCallback(async () => {
    setPhase('starting');
    setStartError(null);
    setSendError(null);
    attemptsRef.current = [];
    lastAttemptRef.current = null;
    inflightRef.current = null;
    try {
      const s = await reviewApi.start();
      sessionRef.current = s;
      indexRef.current = 0;
      setSession(s);
      setIndex(0);
      setPhase('running');
    } catch {
      setPhase('picking');
      setStartError(STR.session.startError);
    }
  }, []);

  const complete = useCallback(async () => {
    const s = sessionRef.current;
    if (!s) return;
    
    const result = await sessionApi.complete(s.id, []);
    sessionRef.current = result;
    
    if (userIdRef.current) {
      await queryClient.invalidateQueries({ queryKey: progressKeys.detail(userIdRef.current) });
      if (result.type === 'REVIEW') {
        await queryClient.invalidateQueries({ queryKey: reviewKeys.byUser(userIdRef.current) });
      }
    }
    const total = attemptsRef.current.length;
    const solved = attemptsRef.current.filter((a) => a.result.startsWith('SOLVED')).length;
    const skipped = attemptsRef.current.filter((a) => a.result === 'SKIPPED').length;
    setSummary({ total, solved, skipped });
    setPhase('summary');
  }, [queryClient]);

  
  const moveNext = useCallback(() => {
    const nextIndex = indexRef.current + 1;
    if (nextIndex < queueOf(sessionRef.current).length) {
      indexRef.current = nextIndex;
      setIndex(nextIndex);
    } else {
      void complete();
    }
  }, [complete]);

  const submit = useCallback(
    async (attempt: SolvedAttempt, advanceAfter: boolean) => {
      const positionId = queueOf(sessionRef.current)[indexRef.current];
      if (!positionId || inflightRef.current === positionId) return;
      inflightRef.current = positionId;
      lastAttemptRef.current = attempt;
      advanceRef.current = advanceAfter;
      setSending(true);
      setSendError(null);
      try {
        await reviewApi.attempt({ positionId, ...attempt });
        attemptsRef.current = [...attemptsRef.current, { ...attempt, positionId }];
        
        
        if (advanceAfter) moveNext();
      } catch {
        
        inflightRef.current = null;
        setSendError(STR.review.attemptError);
      } finally {
        setSending(false);
      }
    },
    [moveNext],
  );

  
  const submitRef = useRef<(attempt: SolvedAttempt, advance: boolean) => void>(() => {});
  submitRef.current = (attempt, advance) => void submit(attempt, advance);
  const onAttempt = useCallback(
    (attempt: SolvedAttempt) => submitRef.current(attempt, attempt.result === 'SKIPPED'),
    [],
  );
  
  const onRevealSolved = useCallback(() => submitRef.current(shownSolutionAttempt(), false), []);

  
  const retry = useCallback(() => {
    const attempt = lastAttemptRef.current;
    if (attempt) void submit(attempt, advanceRef.current);
  }, [submit]);

  const backHome = useCallback(() => {
    setPhase('picking');
    setSession(null);
    setIndex(0);
    setSummary(null);
    setSendError(null);
    attemptsRef.current = [];
    lastAttemptRef.current = null;
    inflightRef.current = null;
    sessionRef.current = null;
    
    if (userIdRef.current) {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.byUser(userIdRef.current) });
    }
  }, [queryClient]);

  return {
    phase,
    session,
    index,
    
    queue: queueOf(session),
    total: queueOf(session).length,
    summary,
    
    startError,
    
    sending,
    sendError,
    startReview,
    onAttempt,
    onRevealSolved,
    retry,
    advance: moveNext,
    backHome,
  };
}
