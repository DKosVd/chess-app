import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import type { DrillItem, DrillKind } from '@/api/drills';
import { useAuth } from '@/features/auth/use-auth';
import { cn } from '@/lib/cn';
import { formatTime } from '@/lib/format-time';
import { STR } from '@/ui/strings';
import { drillKindHref, STORM_REVIEW_MS, stormTimeLimitSeconds } from './constants';
import { DrillCard } from './drill-card';
import { DrillHistory } from './drill-history';
import { DrillLeaderboard } from './drill-leaderboard';
import { useDrillSetting } from './drill-settings';
import { useDrillAttempt, drillAttemptBody } from './use-drill-attempt';
import type { DrillAnswer } from './use-drill-solver';
import { useDrillStorm, useDrillStormSubmit } from './use-drill-storm';


function StormStat({
  value,
  label,
  tone,
}: {
  value: number | string;
  label: string;
  tone?: 'success' | 'danger';
}) {
  return (
    <div className="flex flex-wrap gap-x-8 gap-y-3 rounded-lg border border-border bg-surface px-4 py-3">
      <p
        className={cn(
          'tabular text-2xl font-semibold',
          tone === 'success' ? 'text-success' : tone === 'danger' ? 'text-danger' : 'text-ink',
        )}
      >
        {value}
      </p>
      <p className="text-xs text-ink-faint">{label}</p>
    </div>
  );
}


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
    return <span className="tabular text-xs text-ink-faint">{formatTime(elapsed)}</span>;
  }

  const remaining = Math.max(0, timeLimitSeconds - elapsed);
  const tone =
    remaining <= 30 ? 'text-danger' : remaining <= 60 ? 'text-warning' : 'text-ink-muted';
  return (
    <span className={cn('tabular text-xs', tone)}>
      {STR.drills.stormTimeLeft} {formatTime(remaining)}
    </span>
  );
}


export function DrillStorm({
  kind,
  items,
  runId,
}: {
  kind: DrillKind;
  items: DrillItem[];
  runId: string | null;
}) {
  const storm = useDrillStorm(items, stormTimeLimitSeconds(kind));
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
    if (nothingDone) navigate(drillKindHref(kind));
  }, [nothingDone, navigate, kind]);

  if (!storm.done && storm.current) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          
          {storm.timeLimitSeconds === null ? (
            <span className="text-ink-muted">
              {STR.drills.progress} {storm.index + 1} / {storm.total}
            </span>
          ) : null}
          <StormTimer startedAt={storm.startedAt} timeLimitSeconds={storm.timeLimitSeconds} />
          <span className="tabular text-xs text-success">
            {STR.drills.correctShort}: {storm.correct}
          </span>
          <span className="tabular text-xs text-danger">
            {STR.drills.errorsShort}: {storm.errors}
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
          actions={
            storm.phase === 'review' && reviewMs > 0 ? (
              <Button type="button" onClick={storm.commit}>
                {STR.drills.next}
              </Button>
            ) : null
          }
        />
      </div>
    );
  }

  
  if (nothingDone) return null;

  return (
    <div className="flex flex-col gap-6">
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>{STR.drills.stormFinish}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <p className="text-sm text-ink-muted">
            {storm.timeUp
              ? STR.drills.stormTimeUp
              : storm.stoppedByPlayer
                ? STR.drills.stormStopped
                : STR.drills.stormCardsDone}
          </p>
          <div className="flex flex-wrap gap-3">
            <StormStat value={storm.correct} label={STR.drills.correctShort} tone="success" />
            <StormStat value={storm.errors} label={STR.drills.errorsShort} tone="danger" />
            <StormStat value={formatTime(storm.timeSpentSeconds)} label={STR.drills.timeShort} />
          </div>

          {submitted ? (
            <p className="rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm font-medium text-success">
              {already ? STR.drills.stormAlreadyTitle : STR.drills.stormSubmitted}
            </p>
          ) : (
            <>
              {submit.isError ? (
                <p role="alert" className="text-sm text-danger">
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

          {already ? <p className="text-xs text-ink-faint">{STR.drills.stormAlreadyText}</p> : null}
        </CardContent>
      </Card>

      {submitted ? <DrillLeaderboard kind={kind} myUserId={user?.id} /> : null}

      <DrillHistory entries={storm.entries} />
    </div>
  );
}
