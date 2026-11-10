import { CircleNotch, Eye, FlagCheckered, SkipForward } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { TASK_ACTIONS } from '@/features/task-actions/constants';
import { cn } from '@/lib/cn';


export interface TaskActionsProps {
  
  onSkip?: () => void;
  
  onReveal?: () => void;
  
  onFinish?: () => void;
  
  disabled?: boolean;
  
  skipLoading?: boolean;
  
  beforeReveal?: ReactNode;
  
  stretch?: boolean;
}


export function TaskActions({
  onSkip,
  onReveal,
  onFinish,
  disabled = false,
  skipLoading = false,
  beforeReveal,
  stretch = false,
}: TaskActionsProps) {
  if (!onSkip && !onReveal && !onFinish && !beforeReveal) return null;
  
  const share = stretch ? 'min-w-0 flex-1' : undefined;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', stretch && 'w-full')}>
      {beforeReveal}
      {onReveal ? (
        <Button
          type="button"
          variant="soft"
          size="sm"
          className={share}
          disabled={disabled}
          onClick={onReveal}
        >
          <Eye aria-hidden="true" />
          {TASK_ACTIONS.reveal}
        </Button>
      ) : null}
      {onSkip ? (
        <Button
          type="button"
          variant="caution"
          size="sm"
          className={share}
          disabled={disabled || skipLoading}
          aria-busy={skipLoading || undefined}
          onClick={onSkip}
        >
          
          {skipLoading ? (
            <CircleNotch aria-hidden="true" className="motion-safe:animate-spin" />
          ) : (
            <SkipForward aria-hidden="true" />
          )}
          {TASK_ACTIONS.skip}
        </Button>
      ) : null}
      {onFinish ? (
        <Button
          type="button"
          variant="default"
          size="sm"
          className={share}
          disabled={disabled}
          onClick={onFinish}
        >
          <FlagCheckered aria-hidden="true" />
          {TASK_ACTIONS.finish}
        </Button>
      ) : null}
    </div>
  );
}
