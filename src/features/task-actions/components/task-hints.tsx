import { Lightbulb, ArrowUpRight, TextT } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';


export interface TaskHintsProps {
  
  onHighlight?: () => void;
  
  onWords?: () => void;
  
  onMove?: () => void;
}

export function TaskHintButton({
  icon,
  onClick,
  children,
}: {
  
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onClick}>
      {icon}
      {children}
    </Button>
  );
}


export function TaskHints({ onHighlight, onWords, onMove }: TaskHintsProps) {
  if (!onHighlight && !onWords && !onMove) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {onHighlight ? (
        <TaskHintButton icon={<Lightbulb aria-hidden="true" />} onClick={onHighlight}>
          {STR.session.hintHighlight}
        </TaskHintButton>
      ) : null}
      {onWords ? (
        <TaskHintButton icon={<TextT aria-hidden="true" />} onClick={onWords}>
          {STR.session.hintWords}
        </TaskHintButton>
      ) : null}
      {onMove ? (
        <TaskHintButton icon={<ArrowUpRight aria-hidden="true" />} onClick={onMove}>
          {STR.session.hintMove}
        </TaskHintButton>
      ) : null}
    </div>
  );
}
