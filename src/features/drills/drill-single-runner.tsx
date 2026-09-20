import { useCallback, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import type { DrillItem } from '@/api/drills';
import { STR } from '@/ui/strings';
import { DrillCard } from './drill-card';
import { drillAttemptBody, useDrillAttempt } from './use-drill-attempt';
import type { DrillAnswer } from './use-drill-solver';


export function DrillSingle({
  item,
  onNext,
  header,
}: {
  item: DrillItem;
  onNext: () => void;
  
  header?: ReactNode;
}) {
  const attempt = useDrillAttempt(item.kind);
  const [answer, setAnswer] = useState<DrillAnswer | null>(null);

  const handleAnswer = useCallback(
    (result: DrillAnswer) => {
      setAnswer(result);
      attempt.mutate({ id: item.id, body: drillAttemptBody(result) });
    },
    [attempt, item.id],
  );

  const sendAgain = () => {
    if (answer) attempt.mutate({ id: item.id, body: drillAttemptBody(answer) });
  };

  return (
    <DrillCard
      item={item}
      onAnswer={handleAnswer}
      header={header}
      actions={
        answer ? (
          <>
            {attempt.isError ? (
              <p role="alert" className="text-sm text-miss">
                {STR.drills.attemptError}
              </p>
            ) : null}
            <Button
              type="button"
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
    />
  );
}
