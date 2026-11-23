import { useCallback, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { dailyPlanApi, type RatingChange } from '@/api/daily-plan';
import type { Position } from '@/api/session';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useOutcomeSound } from '@/features/board/hooks/use-outcome-sound';
import { type SolvedAttempt } from '@/features/session/utils/position-solver';
import { dailyPlanKeys } from '@/features/plan/api/queries';
import { outcomeOfAttempt, type ThemeTaskOutcome } from '@/features/plan/utils/task-outcome';
import { STR } from '@/ui/strings';


export type ThemeRunPhase = 'idle' | 'running' | 'summary';

export interface ThemeRunSummary {
  total: number;
  solved: number;
  
  unresolved: number;
}


export interface ThemeRunResult {
  position: Position;
  attempt: SolvedAttempt;
}


export type { ThemeTaskOutcome };

export interface ThemeRun {
  phase: ThemeRunPhase;
  
  position: Position | null;
  index: number;
  total: number;
  sending: boolean;
  error: string | null;
  
  change: RatingChange | null;
  
  xpGained: number | null;
  summary: ThemeRunSummary;
  
  start: (positions: Position[], fromPositionId?: string) => void;
  
  onAttempt: (attempt: SolvedAttempt) => void;
  
  onRevealSolved: (attempt: SolvedAttempt) => void;
  retry: () => void;
  
  advance: () => void;
  
  toList: () => void;
  
  outcomeOf: (positionId: string) => ThemeTaskOutcome | null;
}


export function themeQueue(positions: Position[], fromPositionId?: string): Position[] {
  if (!fromPositionId) return positions;
  const from = positions.findIndex((position) => position.id === fromPositionId);
  return from === -1 ? positions : positions.slice(from);
}


export function useThemeRun(): ThemeRun {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const playOutcome = useOutcomeSound();

  const [queue, setQueue] = useState<Position[] | null>(null);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<ThemeRunResult[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [change, setChange] = useState<RatingChange | null>(null);
  const [xpGained, setXpGained] = useState<number | null>(null);
  const lastAttemptRef = useRef<SolvedAttempt | null>(null);
  
  const lastAdvanceRef = useRef(false);
  
  const inflightRef = useRef<string | null>(null);

  const start = useCallback((positions: Position[], fromPositionId?: string) => {
    const queue = themeQueue(positions, fromPositionId);
    if (queue.length === 0) return;
    lastAttemptRef.current = null;
    lastAdvanceRef.current = false;
    inflightRef.current = null;
    setQueue(queue);
    setIndex(0);
    setResults([]);
    setError(null);
    setChange(null);
    setXpGained(null);
  }, []);

  const submit = useCallback(
    async (attempt: SolvedAttempt, advance: boolean) => {
      const position = queue?.[index];
      if (!position || inflightRef.current === position.id) return;
      inflightRef.current = position.id;
      lastAttemptRef.current = attempt;
      lastAdvanceRef.current = advance;
      setSending(true);
      setError(null);
      try {
        const plan = await dailyPlanApi.recordAttempt({ positionId: position.id, ...attempt });
        if (userId) queryClient.setQueryData(dailyPlanKeys.detail(userId), plan);
        setResults((previous) => [...previous, { position, attempt }]);
        setChange(plan.ratingChange ?? null);
        
        
        setXpGained(advance ? null : (plan.xpGained ?? null));
        
        
        playOutcome(attempt.result.startsWith('SOLVED') ? 'win' : 'loss');
        
        
        
        
        
        if (advance) setIndex((previous) => previous + 1);
      } catch {
        
        inflightRef.current = null;
        setError(STR.daily.attemptError);
      } finally {
        setSending(false);
      }
    },
    [queue, index, userId, queryClient, playOutcome],
  );

  
  const submitRef = useRef<(attempt: SolvedAttempt, advance: boolean) => void>(() => {});
  submitRef.current = (attempt, advance) => void submit(attempt, advance);
  const onAttempt = useCallback(
    (attempt: SolvedAttempt) => submitRef.current(attempt, attempt.result === 'SKIPPED'),
    [],
  );
  
  const onRevealSolved = useCallback(
    (closed: SolvedAttempt) => submitRef.current(closed, false),
    [],
  );

  
  const retry = useCallback(() => {
    const attempt = lastAttemptRef.current;
    if (attempt) void submit(attempt, lastAdvanceRef.current);
  }, [submit]);

  
  const advance = useCallback(() => {
    
    setChange(null);
    setXpGained(null);
    setIndex((previous) => previous + 1);
  }, []);

  
  const toList = useCallback(() => {
    lastAttemptRef.current = null;
    lastAdvanceRef.current = false;
    inflightRef.current = null;
    setQueue(null);
    setIndex(0);
    setError(null);
    setChange(null);
    setXpGained(null);
  }, []);

  const phase: ThemeRunPhase =
    queue === null ? 'idle' : index < queue.length ? 'running' : 'summary';

  const outcomes = useMemo(() => {
    const map = new Map<string, ThemeTaskOutcome>();
    for (const result of results) {
      
      map.set(result.position.id, outcomeOfAttempt(result.attempt.result));
    }
    return map;
  }, [results]);
  const outcomeOf = useCallback(
    (positionId: string) => outcomes.get(positionId) ?? null,
    [outcomes],
  );

  return {
    phase,
    position: phase === 'running' && queue ? (queue[index] ?? null) : null,
    index,
    total: queue?.length ?? 0,
    sending,
    error,
    change,
    xpGained,
    summary: {
      total: results.length,
      solved: results.filter((result) => result.attempt.result.startsWith('SOLVED')).length,
      
      unresolved: results.filter((result) => !result.attempt.result.startsWith('SOLVED')).length,
    },
    start,
    onAttempt,
    onRevealSolved,
    retry,
    advance,
    toList,
    outcomeOf,
  };
}
