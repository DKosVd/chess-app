import { RotateCcwSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { STR } from '@/ui/strings';


export function BoardFlipButton({
  flipped,
  onFlip,
}: {
  
  flipped: boolean;
  
  onFlip: () => void;
}) {
  return (
    
    <Tooltip label={STR.board.flipHint} side="bottom">
      <Button
        variant="ghost"
        size="icon"
        className="h-10 w-10 shrink-0 text-ink-2 [&_svg]:size-5"
        aria-label={STR.board.flipAction}
        aria-pressed={flipped}
        onClick={onFlip}
      >
        <RotateCcwSquare aria-hidden="true" />
      </Button>
    </Tooltip>
  );
}
