import { Button } from '@/components/ui/button';
import { TASK_ACTIONS, type TaskExit } from './constants';


export interface TaskActionsProps {
  
  onSkip?: () => void;
  
  onReveal?: () => void;
  
  exit: TaskExit;
  
  disabled?: boolean;
}


export function TaskActions({ onSkip, onReveal, exit, disabled = false }: TaskActionsProps) {
  return (
    <div className="grid gap-2">
      {onReveal ? (
        <Button type="button" variant="secondary" disabled={disabled} onClick={onReveal}>
          {TASK_ACTIONS.reveal}
        </Button>
      ) : null}
      {onSkip ? (
        <Button type="button" variant="outline" disabled={disabled} onClick={onSkip}>
          {TASK_ACTIONS.skip}
        </Button>
      ) : null}
      <Button type="button" variant="outline" onClick={exit.onExit}>
        {exit.label}
      </Button>
    </div>
  );
}
