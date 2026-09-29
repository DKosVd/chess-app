import { useCallback, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { sessionApi } from '@/api/session';
import { reviewApi } from '@/api/review';
import type { Session, SessionAttempt, TrainingCategory } from '@/api/session';
import { useAuth } from '@/features/auth/use-auth';
import { DEFAULT_SESSION_VOLUME } from '@/features/session/constants';
import { progressKeys } from '@/features/progress/queries';
import { reviewKeys } from '@/features/review/queries';
import { STR } from '@/ui/strings';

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

  const sessionRef = useRef<Session | null>(null);
  const indexRef = useRef(0);
  const attemptsRef = useRef<SessionAttempt[]>([]);

  const userIdRef = useRef(user?.id);
  userIdRef.current = user?.id;

  const startTraining = useCallback(
    async (category: TrainingCategory, volume = DEFAULT_SESSION_VOLUME) => {
      setPhase('starting');
      setStartError(null);
      attemptsRef.current = [];
      try {
        const s = await sessionApi.startTrainingRoom(category, volume);
        sessionRef.current = s;
        indexRef.current = 0;
        setSession(s);
        setIndex(0);
        setPhase('running');
      } catch {
        
        setPhase('picking');
        setStartError(STR.session.startError);
      }
    },
    [],
  );

  const startReview = useCallback(async () => {
    setPhase('starting');
    setStartError(null);
    attemptsRef.current = [];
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
    const result = await sessionApi.complete(s.id, attemptsRef.current);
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
    setPhase('picking');
    setSession(null);
    setIndex(0);
    setSummary(null);
    attemptsRef.current = [];
    sessionRef.current = null;
  }, []);

  
  const advance = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    const nextIndex = indexRef.current + 1;
    if (nextIndex < s.positionIds.length) {
      indexRef.current = nextIndex;
      setIndex(nextIndex);
    } else {
      void complete();
    }
  }, [complete]);

  return {
    phase,
    session,
    index,
    total: session?.positionIds.length ?? 0,
    summary,
    
    startError,
    startTraining,
    startReview,
    onAttempt,
    advance,
    backHome,
  };
}
