import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { DRILL_SKIP_BODY, type DrillAttemptBody, type DrillItem } from '@/api/drills';
import { TaskActions } from '@/features/task-actions/components/task-actions';
import { TaskNextRow } from '@/features/task-actions/components/task-next-row';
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

  
  const sendAnswerAgain = () => {
    if (answer) send(drillAttemptBody(answer));
  };
  const answered = answer !== null;
  
  const skipSettled = skipped && attempt.isSuccess;

  return (
    <DrillCard
      item={item}
      onAnswer={handleAnswer}
      header={header}
      exit={exit}
      
      result={
        
        !skipSettled && (attempt.isError || answered) ? (
          <>
            {attempt.isError ? (
              <p role="alert" className="text-sm text-miss-text">
                {STR.drills.attemptError}
              </p>
            ) : null}
            {attempt.isError && answered ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={sendAnswerAgain}
              >
                {STR.common.retry}
              </Button>
            ) : null}
            {answered ? (
              <TaskNextRow
                onNext={onNext}
                label={attempt.isPending ? STR.drills.sending : STR.drills.next}
                disabled={attempt.isPending}
                analysis={item.fen ? { fen: item.fen } : null}
              />
            ) : null}
          </>
        ) : null
      }
      
      actions={
        answered ? null : (
          <TaskActions onSkip={handleSkip} skipLoading={skipped && attempt.isPending} />
        )
      }
    />
  );
}
