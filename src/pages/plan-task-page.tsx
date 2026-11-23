import { useEffect, useRef } from 'react';
import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { LoadingArea } from '@/components/ui/loader';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { PaidPlaceholder } from '@/features/access/components/paid-placeholder';
import { useAccess } from '@/features/access/hooks/use-access';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { ThemeRunner, ThemeSummary } from '@/features/plan/components/theme-runner';
import { ThemeSummaryDialog } from '@/features/plan/components/theme-summary-dialog';
import { usePlanTask } from '@/features/plan/hooks/use-plan-task';
import { useThemeRun } from '@/features/plan/hooks/use-theme-run';


function PlanTaskNotice({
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
      <p role="alert" className="text-sm text-miss-text">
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


function PlanTaskFlow({ positionId }: { positionId: string }) {
  const task = usePlanTask(positionId);
  const run = useThemeRun();
  const [, navigate] = useLocation();
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current || task.isLoading || task.missing || task.queue.length === 0) return;
    startedRef.current = true;
    run.start(task.queue, positionId);
  }, [positionId, task.isLoading, task.missing, task.queue, run]);

  if (task.isLoading) return <LoadingArea size="lg" className="min-h-[50dvh]" />;

  
  
  const missing = task.missing && !startedRef.current;
  if (task.isError || missing) {
    return (
      <PlanTaskNotice
        text={task.isError ? STR.daily.errorText : STR.daily.taskNotFound}
        onRetry={task.refetch}
        onBack={() => navigate(ROUTES.home)}
      />
    );
  }

  if (run.phase === 'running' && run.position) {
    return (
      <ThemeRunner
        topic={task.topicOf(run.position.id)}
        position={run.position}
        index={run.index}
        total={run.total}
        sending={run.sending}
        error={run.error}
        change={run.change}
        xpGained={run.xpGained}
        onAttempt={run.onAttempt}
        onRevealSolved={run.onRevealSolved}
        onRetry={run.retry}
        onExit={() => navigate(ROUTES.home)}
        onAdvance={run.advance}
      />
    );
  }

  if (run.phase === 'summary') {
    return (
      <>
        <ThemeSummary summary={run.summary} onBackToList={() => navigate(ROUTES.home)} />
        <ThemeSummaryDialog summary={run.summary} onBackToList={() => navigate(ROUTES.home)} />
      </>
    );
  }

  return <LoadingArea size="lg" className="min-h-[50dvh]" />;
}


function PlanTaskLockedBody() {
  return <PaidPlaceholder titleAs="h1" />;
}

function PlanTaskBody({ positionId }: { positionId: string }) {
  const access = useAccess();
  const gamification = useGamification();
  const trialActive = gamification.data?.trial.active ?? false;

  if (access.status !== 'ready' || gamification.isLoading) {
    return <LoadingArea size="lg" className="min-h-[50dvh]" />;
  }
  if (!access.canAccess('plan') && !trialActive) return <PlanTaskLockedBody />;

  return <PlanTaskFlow key={positionId} positionId={positionId} />;
}


export function PlanTaskPage() {
  const [match, params] = useRoute(ROUTES.planTask);
  if (!match) return null;

  return (
    <div className="flex flex-col gap-5">
      <PlanTaskBody key={params?.positionId} positionId={params?.positionId ?? ''} />
    </div>
  );
}
