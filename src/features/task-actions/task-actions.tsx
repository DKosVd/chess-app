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
      <Button type="button" variant="ghost" size="sm" onClick={exit.onExit}>
        {exit.label}
      </Button>
    </div>
  );
}
