import { Lightbulb, ArrowUpRight, TextT } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';
import { useHintChain, type HintStepId } from '@/features/task-actions/hooks/use-hint-chain';


export interface TaskHintsProps {
  
  onHighlight?: () => void;
  
  onWords?: () => void;
  
  onMove?: () => void;
}


const STEP_VIEW: Record<HintStepId, { icon: ReactNode; label: string }> = {
  highlight: {
    icon: <Lightbulb aria-hidden="true" />,
    label: STR.session.hintHighlight,
  },
  words: {
    icon: <TextT aria-hidden="true" />,
    label: STR.session.hintWords,
  },
  move: {
    icon: <ArrowUpRight aria-hidden="true" />,
    label: STR.session.hintMoveShort,
  },
};

export function TaskHintButton({
  icon,
  onClick,
  children,
  className,
}: {
  
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
  
  className?: string;
}) {
  return (
    <Button type="button" variant="outline" size="sm" className={className} onClick={onClick}>
      {icon}
      {children}
    </Button>
  );
}


export function TaskHints({ onHighlight, onWords, onMove }: TaskHintsProps) {
  const { current, take } = useHintChain({ onHighlight, onWords, onMove });
  if (!current) return null;

  const view = STEP_VIEW[current.id];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="min-w-28 justify-start"
        data-hint-step={current.id}
        onClick={take}
      >
        {view.icon}
        {view.label}
      </Button>
    </div>
  );
}
