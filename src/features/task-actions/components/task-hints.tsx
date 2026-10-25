import { Lightbulb, ArrowUpRight, TextT } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';


export interface TaskHintsProps {
  
  onHighlight?: () => void;
  
  onWords?: () => void;
  
  onMove?: () => void;
}


export function TaskHints({ onHighlight, onWords, onMove }: TaskHintsProps) {
  if (!onHighlight && !onWords && !onMove) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
      {onHighlight ? (
        <Button type="button" variant="outline" size="sm" onClick={onHighlight}>
          <Lightbulb aria-hidden="true" />
          {STR.session.hintHighlight}
        </Button>
      ) : null}
      {onWords ? (
        <Button type="button" variant="outline" size="sm" onClick={onWords}>
          <TextT aria-hidden="true" />
          {STR.session.hintWords}
        </Button>
      ) : null}
      {onMove ? (
        <Button type="button" variant="outline" size="sm" onClick={onMove}>
          <ArrowUpRight aria-hidden="true" />
          {STR.session.hintMove}
        </Button>
      ) : null}
    </div>
  );
}
