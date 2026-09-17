import { useCallback, useState } from 'react';
import { useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { RouteLoading } from '@/components/route-loading';
import { dailyPlanApi, type DailyPlanBlock } from '@/api/daily-plan';
import { useAuthStore } from '@/features/auth/auth-store';
import { PositionPlayer } from '@/features/session/position-player';
import type { SolvedAttempt } from '@/features/session/position-solver';
import { dailyPlanKeys } from './queries';
import { useDailyPlan } from './use-daily-plan';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


type DailyPhase = 'idle' | 'sending' | 'sent';


function openCardId(block: DailyPlanBlock | null): string | null {
  if (!block) return null;
  const done = new Set(block.completedPositionIds);
  return block.positions.find((position) => !done.has(position.id))?.id ?? null;
}


function DailyNotice({
  text,
  onRetry,
  onBack,
}: {
  text: string;
  onRetry: () => void;
  onBack: () => void;
}) {
  return (
    <div className="flex max-w-xl flex-col items-start gap-4">
      <p role="alert" className="text-sm text-miss">
        {text}
      </p>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" type="button" onClick={onRetry}>
          {STR.common.retry}
        </Button>
        <Button size="sm" type="button" onClick={onBack}>
          {STR.daily.backToPlan}
        </Button>
      </div>
    </div>
  );
}


function DailyTrainerBody({ themeId }: { themeId: string }) {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const plan = useDailyPlan(userId);

  const [phase, setPhase] = useState<DailyPhase>('idle');
  const [error, setError] = useState<string | null>(null);

  const block = plan.data?.blocks.find((candidate) => candidate.themeId === themeId) ?? null;
  const positionId = openCardId(block);

  const submit = useCallback(
    async (attempt: SolvedAttempt) => {
      if (!positionId) return;
      setError(null);
      setPhase('sending');
      try {
        await dailyPlanApi.recordAttempt({ positionId, ...attempt });
        
        if (userId) {
          await queryClient.invalidateQueries({
            queryKey: dailyPlanKeys.detail(userId),
          });
        }
      } catch {
        setError(STR.daily.attemptError);
      }
      setPhase('sent');
    },
    [positionId, userId, queryClient],
  );

  if (plan.isLoading) return <RouteLoading />;

  
  if (plan.isError || !block) {
    return (
      <DailyNotice
        text={plan.isError ? STR.daily.errorText : STR.daily.missing}
        onRetry={() => void plan.refetch()}
        onBack={() => navigate(ROUTES.home)}
      />
    );
  }

  if (phase === 'sending') return <RouteLoading />;

  
  if (!positionId) {
    return (
      <DailyNotice
        text={error ?? STR.daily.themeDone}
        onRetry={() => void plan.refetch()}
        onBack={() => navigate(ROUTES.home)}
      />
    );
  }

  if (phase !== 'sent') {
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
        className="rounded-md border border-good/30 bg-good/10 px-3 py-2 text-sm font-medium text-good"
      >
        {STR.daily.sentText}
      </p>
      {error ? (
        <p role="alert" className="text-sm text-miss">
          {error}
        </p>
      ) : null}
      <div className="flex items-center gap-3">
        <Button size="sm" type="button" onClick={() => setPhase('idle')}>
          {STR.daily.nextTask}
        </Button>
        <Button variant="outline" size="sm" type="button" onClick={() => navigate(ROUTES.home)}>
          {STR.daily.backToPlan}
        </Button>
      </div>
    </div>
  );
}


export function DailyTrainer({ themeId }: { themeId: string }) {
  return <DailyTrainerBody themeId={themeId} />;
}
