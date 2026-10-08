import { Columns2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { STR } from '@/ui/strings';


export function BoardSplitButton({
  split,
  onToggle,
}: {
  
  split: boolean;
  
  onToggle: () => void;
}) {
  return (
    
    <Tooltip label={STR.board.splitHint} side="bottom">
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 shrink-0 text-ink-2"
        aria-label={STR.board.split}
        aria-pressed={split}
        onClick={onToggle}
      >
        <Columns2 aria-hidden="true" />
      </Button>
    </Tooltip>
  );
}
