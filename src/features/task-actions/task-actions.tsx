import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { TASK_ACTIONS, type TaskExit } from './constants';
import { useTaskActions } from './use-task-actions';


export interface TaskActionsProps {
  
  onSkip?: () => void;
  
  onReveal?: () => void;
  
  exit: TaskExit;
  
  disabled?: boolean;
}


export function TaskExitDialogHeader({
  confirm,
  onLeave,
  onStay,
}: {
  confirm: string;
  onLeave: () => void;
  onStay: () => void;
}) {
  return (
    <>
      <DialogTitle>{TASK_ACTIONS.exitTitle}</DialogTitle>
      <DialogDescription>{confirm}</DialogDescription>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onStay}>
          {TASK_ACTIONS.exitStay}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onLeave}>
          {TASK_ACTIONS.exitLeave}
        </Button>
      </div>
    </>
  );
}


export function TaskActionsBody({ onSkip, onReveal, exit, disabled = false }: TaskActionsProps) {
  const actions = useTaskActions(exit.onConfirm);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {onSkip ? (
          <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={onSkip}>
            {TASK_ACTIONS.skip}
          </Button>
        ) : null}
        {onReveal ? (
          <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={onReveal}>
            {TASK_ACTIONS.reveal}
          </Button>
        ) : null}
        <Button type="button" variant="ghost" size="sm" onClick={actions.requestExit}>
          {exit.label}
        </Button>
      </div>

      <Dialog open={actions.exiting} onOpenChange={actions.onExitDialogChange}>
        <DialogContent>
          <TaskExitDialogHeader
            confirm={exit.confirm}
            onLeave={actions.confirmExit}
            onStay={actions.cancelExit}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}


export function TaskActions(props: TaskActionsProps) {
  return <TaskActionsBody {...props} />;
}
