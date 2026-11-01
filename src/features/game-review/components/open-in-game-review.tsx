import { ClipboardText } from '@phosphor-icons/react';
import { useMemo } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';
import { newTabTarget } from '@/lib/display-mode';
import { STR } from '@/ui/strings';
import { gameReviewLink } from '@/features/game-review/constants';




function useGameReviewLink(pgn: string): string | null {
  return useMemo(() => gameReviewLink(pgn), [pgn]);
}

export function GameReviewLink({
  pgn,
  
  label,
  className,
}: {
  pgn: string;
  label?: string;
  className?: string;
}) {
  const href = useGameReviewLink(pgn);
  if (!href) return null;
  
  const newTab = newTabTarget();

  return (
    <Tooltip label={STR.gameReview.openHint}>
      <a
        href={href}
        
        
        target={newTab}
        rel={newTab ? 'noopener noreferrer' : undefined}
        
        aria-label={label}
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'self-start gap-1.5 text-xs',
          className,
        )}
      >
        <ClipboardText aria-hidden="true" className="size-3.5" />
        {STR.gameReview.openInReview}
        <span className="sr-only"> — {STR.gameReview.openNewTab}</span>
      </a>
    </Tooltip>
  );
}
