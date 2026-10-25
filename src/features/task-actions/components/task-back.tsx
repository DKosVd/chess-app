import { ArrowLeft } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import type { TaskExit } from '@/features/task-actions/constants';


export function TaskBack({ exit }: { exit: TaskExit }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="justify-start text-ink-2"
      title={exit.label}
      onClick={exit.onExit}
    >
      <ArrowLeft aria-hidden="true" />
      <span className="lg:sr-only">{exit.label}</span>
    </Button>
  );
}
