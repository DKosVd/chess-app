import { ArrowLeft } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import type { TaskExit } from '@/features/task-actions/constants';


export function TaskBack({ exit }: { exit: TaskExit }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      
      className="text-ink w-full justify-start gap-2 lg:size-12 lg:w-12 lg:justify-center lg:rounded-full lg:px-0"
      title={exit.label}
      onClick={exit.onExit}
    >
      <ArrowLeft aria-hidden="true" className="size-6" />
      <span className="lg:sr-only">{exit.label}</span>
    </Button>
  );
}
