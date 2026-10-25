import { ArrowsClockwise } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function BoardFlipButton({
  flipped,
  onFlip,
}: {
  
  flipped: boolean;
  
  onFlip: () => void;
}) {
  return (
    
    <Tooltip label={flipped ? STR.board.flipHintBack : STR.board.flipHint} side="bottom">
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0 text-ink-2 [&_svg]:size-6"
        aria-label={STR.board.flipAction}
        aria-pressed={flipped}
        onClick={onFlip}
      >
        <ArrowsClockwise
          aria-hidden="true"
          className={cn('transition-transform duration-300', flipped && 'rotate-180')}
        />
      </Button>
    </Tooltip>
  );
}
