import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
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

  
  const advancedRef = useRef(false);
  useEffect(() => {
    if (!skipped || !attempt.isSuccess || advancedRef.current) return;
    advancedRef.current = true;
    onNext();
  }, [attempt.isSuccess, onNext, skipped]);

  
  const sendAgain = () => send(answer ? drillAttemptBody(answer) : DRILL_SKIP_BODY);

  return (
    <DrillCard
      item={item}
      onAnswer={handleAnswer}
      header={header}
      exit={exit}
      
      result={
        
        closed && !(skipped && attempt.isSuccess) ? (
          <>
            
            {skipped && attempt.isPending ? (
              <p role="status" className="text-sm text-ink-2">
                {STR.drills.sending}
              </p>
            ) : null}
            {attempt.isError ? (
              <p role="alert" className="text-sm text-miss-text">
                {STR.drills.attemptError}
              </p>
            ) : null}
            {attempt.isError ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={sendAgain}
              >
                {STR.common.retry}
              </Button>
            ) : skipped ? null : (
              <Button
                type="button"
                variant="positive"
                size="sm"
                className="self-start"
                disabled={attempt.isPending}
                onClick={onNext}
              >
                {attempt.isPending ? STR.drills.sending : STR.drills.next}
              </Button>
            )}
          </>
        ) : null
      }
      actions={closed ? null : <TaskActions onSkip={handleSkip} />}
    />
  );
}
