import { Eye, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';
import { TASK_ACTIONS } from '@/features/task-actions/constants';


export interface TaskActionsProps {
  
  onSkip?: () => void;
  
  onReveal?: () => void;
  
  disabled?: boolean;
}


export function TaskActions({ onSkip, onReveal, disabled = false }: TaskActionsProps) {
  if (!onSkip && !onReveal) return null;

  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <p className="text-[13px] font-medium text-ink-3">{STR.taskActions.title}</p>
      {onReveal ? (
        <Button type="button" variant="secondary" disabled={disabled} onClick={onReveal}>
          <Eye aria-hidden="true" />
          {TASK_ACTIONS.reveal}
        </Button>
      ) : null}
      {onSkip ? (
        <Button
          type="button"
          variant="outline"
          className="border-miss-edge text-miss-text hover:bg-miss-soft hover:text-miss-text"
          disabled={disabled}
          onClick={onSkip}
        >
          <SkipForward aria-hidden="true" />
          {TASK_ACTIONS.skip}
        </Button>
      ) : null}
    </div>
  );
}
