import { ArrowLeft, Eye, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';
import { TASK_ACTIONS, type TaskExit } from './constants';


export interface TaskActionsProps {
  
  onSkip?: () => void;
  
  onReveal?: () => void;
  
  exit: TaskExit;
  
  disabled?: boolean;
}


export function TaskActions({ onSkip, onReveal, exit, disabled = false }: TaskActionsProps) {
  const hasActions = Boolean(onSkip || onReveal);

  return (
    <div className="flex flex-col gap-3">
      {hasActions ? (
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
      ) : null}
      
      <div className="border-t border-border pt-3">
        <Button type="button" variant="ghost" className="text-ink-2" onClick={exit.onExit}>
          <ArrowLeft aria-hidden="true" />
          {exit.label}
        </Button>
      </div>
    </div>
  );
}
