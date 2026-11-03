import { useCallback, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { DRILL_SKIP_BODY, type DrillAttemptBody, type DrillItem } from '@/api/drills';
import { TaskActions } from '@/features/task-actions/components/task-actions';
import type { TaskExit } from '@/features/task-actions/constants';
import { STR } from '@/ui/strings';
import { DrillCard } from './drill-card';
import { drillAttemptBody, useDrillAttempt } from '@/features/drills/hooks/use-drill-attempt';
import type { DrillAnswer } from '@/features/drills/hooks/use-drill-solver';


export function DrillSingle({
  item,
  onNext,
  header,
  exit,
}: {
  item: DrillItem;
  onNext: () => void;
  
  header?: ReactNode;
  
  exit: TaskExit;
}) {
  const attempt = useDrillAttempt(item.kind);
  const [answer, setAnswer] = useState<DrillAnswer | null>(null);
  
  const [skipped, setSkipped] = useState(false);
  const closed = answer !== null || skipped;

  const send = useCallback(
    (body: DrillAttemptBody) => attempt.mutate({ id: item.id, body }),
    [attempt, item.id],
  );

  const handleAnswer = useCallback(
    (result: DrillAnswer) => {
      setAnswer(result);
      send(drillAttemptBody(result));
    },
    [send],
  );

  const handleSkip = useCallback(() => {
    setSkipped(true);
    send(DRILL_SKIP_BODY);
  }, [send]);

  
  const sendAgain = () => send(answer ? drillAttemptBody(answer) : DRILL_SKIP_BODY);

  return (
    <DrillCard
      item={item}
      onAnswer={handleAnswer}
      header={header}
      exit={exit}
      
      result={
        closed ? (
          <>
            {skipped ? <p className="text-sm text-ink-2">{STR.drills.skippedCard}</p> : null}
            {attempt.isError ? (
              <p role="alert" className="text-sm text-miss-text">
                {STR.drills.attemptError}
              </p>
            ) : null}
            <Button
              type="button"
              size="sm"
              className="self-start"
              disabled={attempt.isPending}
              onClick={attempt.isError ? sendAgain : onNext}
            >
              {attempt.isPending
                ? STR.drills.sending
                : attempt.isError
                  ? STR.common.retry
                  : STR.drills.next}
            </Button>
            
          </>
        ) : null
      }
      actions={closed ? null : <TaskActions onSkip={handleSkip} />}
    />
  );
}
