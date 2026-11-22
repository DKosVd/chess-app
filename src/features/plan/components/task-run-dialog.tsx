import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { LoadingArea } from '@/components/ui/loader';
import { STR } from '@/ui/strings';
import { usePlanTask } from '@/features/plan/hooks/use-plan-task';
import { useThemeRun } from '@/features/plan/hooks/use-theme-run';
import { ThemeRunner, ThemeSummary } from './theme-runner';


function TaskDialogNotice({ text, onClose }: { text: string; onClose: () => void }) {
  return (
    <div className="flex max-w-xl flex-col items-start gap-4">
      <p role="alert" className="text-sm text-miss-text">
        {text}
      </p>
      <Button size="sm" type="button" onClick={onClose}>
        {STR.daily.backToPlan}
      </Button>
    </div>
  );
}


export function TaskRunDialog({
  positionId,
  onClose,
}: {
  positionId: string;
  onClose: () => void;
}) {
  const task = usePlanTask(positionId);
  const run = useThemeRun();
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current || task.isLoading || task.missing || task.queue.length === 0) return;
    startedRef.current = true;
    run.start(task.queue, positionId);
  }, [positionId, task.isLoading, task.missing, task.queue, run]);

  const missing = task.missing && !startedRef.current;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        layer="viewport"
        mobile="fullscreen"
        overlay="attention"
        className="h-[min(94dvh,58rem)] w-[min(96vw,92rem)] max-w-none items-stretch overflow-y-auto p-2 sm:p-3"
      >
        <DialogTitle className="sr-only">
          {task.node?.position.questionTitle ?? STR.daily.taskTitle}
        </DialogTitle>

        {task.isLoading ? (
          <LoadingArea size="lg" className="min-h-[50dvh]" />
        ) : task.isError || missing ? (
          <TaskDialogNotice
            text={task.isError ? STR.daily.errorText : STR.daily.taskNotFound}
            onClose={onClose}
          />
        ) : run.phase === 'running' && run.position ? (
          <ThemeRunner
            topic={task.topicOf(run.position.id)}
            position={run.position}
            index={run.index}
            total={run.total}
            sending={run.sending}
            error={run.error}
            change={run.change}
            onAttempt={run.onAttempt}
            onRevealSolved={run.onRevealSolved}
            onRetry={run.retry}
            onExit={onClose}
            onAdvance={run.advance}
          />
        ) : run.phase === 'summary' ? (
          <div className="flex w-full flex-1 items-center justify-center p-2">
            <ThemeSummary summary={run.summary} onBackToList={onClose} />
          </div>
        ) : (
          <LoadingArea size="lg" className="min-h-[50dvh]" />
        )}
      </DialogContent>
    </Dialog>
  );
}
