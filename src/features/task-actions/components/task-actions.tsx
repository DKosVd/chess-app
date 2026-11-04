import { Eye, SkipForward } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { TASK_ACTIONS } from '@/features/task-actions/constants';


export interface TaskActionsProps {
  
  onSkip?: () => void;
  
  onReveal?: () => void;
  
  disabled?: boolean;
  
  skipLoading?: boolean;
}


export function TaskActions({
  onSkip,
  onReveal,
  disabled = false,
  skipLoading = false,
}: TaskActionsProps) {
  if (!onSkip && !onReveal) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {onReveal ? (
        <Button type="button" variant="soft" size="sm" disabled={disabled} onClick={onReveal}>
          <Eye aria-hidden="true" />
          {TASK_ACTIONS.reveal}
        </Button>
      ) : null}
      {onSkip ? (
        <Button
          type="button"
          variant="caution"
          size="sm"
          disabled={disabled}
          loading={skipLoading}
          onClick={onSkip}
        >
          <SkipForward aria-hidden="true" />
          {TASK_ACTIONS.skip}
        </Button>
      ) : null}
    </div>
  );
}
