import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { sessionApi } from '@/api/session';
import { reviewApi } from '@/api/review';
import { diagnosticApi } from '@/api/diagnostic';
import type { Session, SessionAttempt, TrainingCategory } from '@/api/session';
import { useAuth } from '@/features/auth/use-auth';
import { DEFAULT_SESSION_VOLUME } from '@/features/session/constants';
import { progressKeys } from '@/features/progress/queries';
import { reviewKeys } from '@/features/review/queries';
import { diagnosticKeys } from '@/features/diagnostic/queries';

export type SessionMode = 'training' | 'daily' | 'review' | 'diagnostic';
export type FlowPhase = 'picking' | 'starting' | 'running' | 'summary';

export interface SessionSummary {
  total: number;
  solved: number;
  skipped: number;
}


export function useSessionFlow(mode: SessionMode) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<FlowPhase>(mode === 'daily' ? 'starting' : 'picking');
  const [session, setSession] = useState<Session | null>(null);
  const [index, setIndex] = useState(0);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [skipping, setSkipping] = useState(false);

  const sessionRef = useRef<Session | null>(null);
  const indexRef = useRef(0);
  const attemptsRef = useRef<SessionAttempt[]>([]);

  const userIdRef = useRef(user?.id);
  userIdRef.current = user?.id;

  const startTraining = useCallback(
    async (category: TrainingCategory, volume = DEFAULT_SESSION_VOLUME) => {
      setPhase('starting');
      attemptsRef.current = [];
      const s = await sessionApi.startTrainingRoom(category, volume);
      sessionRef.current = s;
      indexRef.current = 0;
      setSession(s);
      setIndex(0);
      setPhase('running');
    },
    [],
  );

  const startDaily = useCallback(async () => {
    setPhase('starting');
    attemptsRef.current = [];
    const s = await sessionApi.startDailySession();
    sessionRef.current = s;
    indexRef.current = 0;
    setSession(s);
    setIndex(0);
    setPhase('running');
  }, []);

  
  const startReview = useCallback(async () => {
    setPhase('starting');
    attemptsRef.current = [];
    const s = await reviewApi.start();
    sessionRef.current = s;
    indexRef.current = 0;
    setSession(s);
    setIndex(0);
    setPhase('running');
  }, []);

  
  const startDiagnostic = useCallback(async () => {
    setPhase('starting');
    attemptsRef.current = [];
    const s = await diagnosticApi.start();
    sessionRef.current = s;
    indexRef.current = 0;
    setSession(s);
    setIndex(0);
    setPhase('running');
  }, []);

  
  const skipDiagnostic = useCallback(async () => {
    setSkipping(true);
    try {
      await diagnosticApi.skip();
      attemptsRef.current = [];
      sessionRef.current = null;
      setSession(null);
      setIndex(0);
      setSummary(null);
      setPhase('summary');
    } finally {
      setSkipping(false);
    }
  }, []);

  
  const autoStartedRef = useRef(false);
  useEffect(() => {
    if (mode === 'daily' && !autoStartedRef.current) {
      autoStartedRef.current = true;
      void startDaily();
    }
  }, [mode, startDaily]);

  const complete = useCallback(async () => {
    const s = sessionRef.current;
    if (!s) return;
    const result = await sessionApi.complete(s.id, attemptsRef.current);
    sessionRef.current = result;
    
    if (userIdRef.current) {
      await queryClient.invalidateQueries({ queryKey: progressKeys.detail(userIdRef.current) });
      
      if (result.type === 'REVIEW') {
        await queryClient.invalidateQueries({ queryKey: reviewKeys.byUser(userIdRef.current) });
      }
      
      if (result.type === 'DIAGNOSTIC') {
        await queryClient.invalidateQueries({ queryKey: diagnosticKeys.all });
      }
    }
    const total = attemptsRef.current.length;
    const solved = attemptsRef.current.filter((a) => a.result.startsWith('SOLVED')).length;
    const skipped = attemptsRef.current.filter((a) => a.result === 'SKIPPED').length;
    setSummary({ total, solved, skipped });
    setPhase('summary');
  }, [queryClient]);

  const onAttempt = useCallback(
    (attempt: Omit<SessionAttempt, 'positionId'>) => {
      const s = sessionRef.current;
      if (!s) return;
      const currentIndex = indexRef.current;
      const full: SessionAttempt = {
        ...attempt,
        positionId: s.positionIds[currentIndex],
      };
      attemptsRef.current = [...attemptsRef.current, full];

      const nextIndex = currentIndex + 1;
      if (nextIndex < s.positionIds.length) {
        indexRef.current = nextIndex;
        setIndex(nextIndex);
      } else {
        void complete();
      }
    },
    [complete],
  );

  const backHome = useCallback(() => {
    setPhase(mode === 'daily' ? 'starting' : 'picking');
    setSession(null);
    setIndex(0);
    setSummary(null);
    attemptsRef.current = [];
    sessionRef.current = null;
  }, [mode]);

  return {
    phase,
    session,
    index,
    total: session?.positionIds.length ?? 0,
    summary,
    skipping,
    startTraining,
    startDaily,
    startReview,
    startDiagnostic,
    skipDiagnostic,
    onAttempt,
    backHome,
  };
}
