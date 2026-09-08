import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { RouteLoading } from '@/components/route-loading';
import { sessionApi } from '@/api/session';
import { dailyPlanApi } from '@/api/daily-plan';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { useAuthStore } from '@/features/auth/auth-store';
import { PositionPlayer } from '@/features/session/position-player';
import type { SolvedAttempt } from '@/features/session/position-solver';
import { dailyPlanKeys } from './queries';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

type DailyPhase = 'dealing' | 'playing' | 'submitted' | 'ended';


function DailyTrainerBody({ themeId }: { themeId: string }) {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const [phase, setPhase] = useState<DailyPhase>('dealing');
  const [positionId, setPositionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const frozenRef = useRef(false);

  const deal = useCallback(async () => {
    setError(null);
    setPhase('dealing');
    try {
      
      if (!frozenRef.current) {
        frozenRef.current = true;
        await sessionApi.startDailySession().catch(() => {
          
        });
      }
      const task = await dailyPlanApi.next(themeId);
      setPositionId(task.position.id);
      setPhase('playing');
    } catch (err) {
      const quotaDone = err instanceof ApiError && err.status === HTTP_STATUS.BAD_REQUEST;
      setError(quotaDone ? STR.daily.themeDone : STR.daily.errorText);
      setPhase('ended');
    }
  }, [themeId]);

  useEffect(() => {
    void deal();
  }, [deal]);

  const submit = useCallback(
    async (attempt: SolvedAttempt) => {
      const id = positionId;
      if (!id) return;
      setError(null);
      setPhase('dealing'); 
      try {
        await dailyPlanApi.recordAttempt({ positionId: id, ...attempt });
        if (userId) {
          await queryClient.invalidateQueries({
            queryKey: dailyPlanKeys.detail(userId),
          });
        }
        setPhase('submitted');
      } catch {
        setError(STR.daily.attemptError);
        setPhase('submitted');
      }
    },
    [positionId, userId, queryClient],
  );

  if (phase === 'dealing') return <RouteLoading />;

  if (phase === 'ended') {
    return (
      <div className="flex max-w-xl flex-col items-start gap-4">
        <p role="alert" className="text-sm text-danger">
          {error ?? STR.daily.errorText}
        </p>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" type="button" onClick={() => void deal()}>
            {STR.common.retry}
          </Button>
          <Button size="sm" type="button" onClick={() => navigate(ROUTES.home)}>
            {STR.daily.backToPlan}
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'playing' && positionId) {
    return (
      <PositionPlayer
        key={positionId}
        positionId={positionId}
        index={0}
        total={1}
        onAttempt={(attempt) => void submit(attempt)}
      />
    );
  }

  
  return (
    <div className="flex max-w-xl flex-col items-start gap-4">
      <p
        role="status"
        className="rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm font-medium text-success"
      >
        {STR.daily.sentText}
      </p>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex items-center gap-3">
        <Button size="sm" type="button" onClick={() => void deal()}>
          {STR.daily.nextTask}
        </Button>
        <Button variant="outline" size="sm" type="button" onClick={() => navigate(ROUTES.home)}>
          {STR.daily.backToPlan}
        </Button>
      </div>
    </div>
  );
}


export function DailyTrainer({ themeId, themeName }: { themeId: string; themeName?: string }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
            {STR.session.dailyTitle}
          </p>
          <h2 className="text-lg font-semibold tracking-tight text-ink">{themeName}</h2>
        </div>
        <a
          href={ROUTES.home}
          className="shrink-0 text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
        >
          {STR.session.backHome}
        </a>
      </div>
      <DailyTrainerBody themeId={themeId} />
    </div>
  );
}
