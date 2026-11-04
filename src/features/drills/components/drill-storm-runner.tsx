import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import type { DrillItem, DrillKind } from '@/api/drills';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { TaskActions } from '@/features/task-actions/components/task-actions';
import { TaskNextRow } from '@/features/task-actions/components/task-next-row';
import type { TaskExit } from '@/features/task-actions/constants';
import { cn } from '@/lib/cn';
import { formatTime } from '@/lib/format-time';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { STORM_REVIEW_MS, stormTimeLimitSeconds } from '@/features/drills/constants';
import { DrillCard } from './drill-card';
import { DrillHistory } from './drill-history';
import { DrillLeaderboard } from './drill-leaderboard';
import { useDrillSetting } from '@/features/drills/utils/drill-settings';
import { useDrillAttempt, drillAttemptBody } from '@/features/drills/hooks/use-drill-attempt';
import type { DrillAnswer } from '@/features/drills/hooks/use-drill-solver';
import { useDrillStorm, useDrillStormSubmit } from '@/features/drills/hooks/use-drill-storm';


function StormTimer({
  startedAt,
  timeLimitSeconds,
}: {
  startedAt: number;
  timeLimitSeconds: number | null;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const elapsed = Math.round((now - startedAt) / 1000);
  if (timeLimitSeconds === null) {
    return <span className="figure text-xs text-ink-3">{formatTime(elapsed)}</span>;
  }

  const remaining = Math.max(0, timeLimitSeconds - elapsed);
  
  
  const tone =
    remaining <= 30 ? 'text-miss-text' : remaining <= 60 ? 'text-hint-text' : 'text-live-text';
  return (
    <span className={cn('figure text-xs', tone)}>
      {STR.drills.stormTimeLeft} {formatTime(remaining)}
    </span>
  );
}


export function DrillStorm({
  kind,
  items,
  runId,
  header,
  exit,
  paused = false,
}: {
  kind: DrillKind;
  items: DrillItem[];
  runId: string | null;
  
  header?: ReactNode;
  
  exit: TaskExit;
  
  paused?: boolean;
}) {
  const storm = useDrillStorm(items, stormTimeLimitSeconds(kind), paused);
  const attempt = useDrillAttempt(kind);
  const submit = useDrillStormSubmit(kind);
  const { user } = useAuth();
  const [, navigate] = useLocation();
  
  const reviewMs = useDrillSetting('stormReview') === 'instant' ? 0 : STORM_REVIEW_MS;

  const handleAnswer = useCallback(
    (result: DrillAnswer) => {
      const card = items[storm.index];
      
      if (card) attempt.mutate({ id: card.id, body: drillAttemptBody(result) });
      storm.answer(result);
    },
    [attempt, items, storm],
  );

  const already = submit.error instanceof ApiError && submit.error.status === HTTP_STATUS.CONFLICT;
  const submitted = submit.isSuccess || already;

  
  
  useEffect(() => {
    if (storm.phase !== 'review') return;
    const timer = window.setTimeout(() => storm.commit(), reviewMs);
    return () => window.clearTimeout(timer);
  }, [reviewMs, storm.phase, storm.commit]);

  
  const nothingDone = storm.done && storm.entries.length === 0;
  useEffect(() => {
    if (nothingDone) navigate(ROUTES.trainDrills);
  }, [nothingDone, navigate]);

  if (!storm.done && storm.current) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          
          {storm.timeLimitSeconds === null ? (
            <span className="text-ink-2">
              {STR.drills.progress} {storm.index + 1} / {storm.total}
            </span>
          ) : null}
          <StormTimer startedAt={storm.startedAt} timeLimitSeconds={storm.timeLimitSeconds} />
          
          <span role="status" className="flex flex-wrap items-center gap-4">
            <span className="figure text-xs text-good-text">
              {STR.drills.correctShort}: {storm.correct}
            </span>
            <span className="figure text-xs text-miss-text">
              {STR.drills.errorsShort}: {storm.errors}
            </span>
          </span>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={storm.finish}
          >
            {STR.drills.finish}
          </Button>
        </div>
        <DrillCard
          key={storm.current.id}
          item={storm.current}
          onAnswer={handleAnswer}
          header={header}
          exit={exit}
          
          result={
            storm.phase === 'review' && reviewMs > 0 ? (
              <TaskNextRow
                onNext={storm.commit}
                label={STR.drills.next}
                analysis={storm.current.fen ? { fen: storm.current.fen } : null}
              />
            ) : null
          }
          actions={
            storm.phase === 'solving' ? (
              
              <TaskActions onSkip={storm.skip} />
            ) : null
          }
        />
      </div>
    );
  }

  
  if (nothingDone) return null;

  return (
    <div className="flex flex-col gap-6">
      {header}
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>{STR.drills.stormFinish}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <p className="text-sm text-ink-2">
            {storm.timeUp
              ? STR.drills.stormTimeUp
              : storm.stoppedByPlayer
                ? STR.drills.stormStopped
                : STR.drills.stormCardsDone}
          </p>
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <Figure value={storm.correct} label={STR.drills.correctShort} size="lg" tone="good" />
            <Figure value={storm.errors} label={STR.drills.errorsShort} size="lg" tone="miss" />
            <Figure
              value={formatTime(storm.timeSpentSeconds)}
              label={STR.drills.timeShort}
              size="lg"
            />
          </div>

          {submitted ? (
            <p className="rounded-md border border-good-edge bg-good-soft px-3 py-2 text-sm font-medium text-good-text">
              {already ? STR.drills.stormAlreadyTitle : STR.drills.stormSubmitted}
            </p>
          ) : (
            <>
              {submit.isError ? (
                <p role="alert" className="text-sm text-miss-text">
                  {STR.drills.stormSubmitError}
                </p>
              ) : null}
              <Button
                type="button"
                disabled={submit.isPending || !runId}
                onClick={() =>
                  submit.mutate({
                    correct: storm.correct,
                    errors: storm.errors,
                    timeSpentSeconds: storm.timeSpentSeconds,
                    runId,
                  })
                }
              >
                {submit.isPending ? STR.drills.sending : STR.drills.stormSubmit}
              </Button>
            </>
          )}

          {already ? <p className="text-xs text-ink-3">{STR.drills.stormAlreadyText}</p> : null}
        </CardContent>
      </Card>

      {submitted ? <DrillLeaderboard kind={kind} myUserId={user?.id} /> : null}

      <DrillHistory entries={storm.entries} />
    </div>
  );
}
