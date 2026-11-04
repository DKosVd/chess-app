import { ArrowLeft } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import type { TaskExit } from '@/features/task-actions/constants';


export function TaskBack({ exit }: { exit: TaskExit }) {
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      
      className="text-ink w-full justify-start gap-2 [&_svg]:size-7 lg:size-14 lg:w-14 lg:justify-center lg:rounded-full lg:px-0 lg:shadow-[var(--shadow-1)]"
      title={exit.label}
      onClick={exit.onExit}
    >
      <ArrowLeft aria-hidden="true" />
      <span className="lg:sr-only">{exit.label}</span>
    </Button>
  );
}
