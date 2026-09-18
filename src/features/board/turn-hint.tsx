import type { Side } from '@/features/board/chess-utils';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function TurnHint({ turn, className }: { turn: Side; className?: string }) {
  const white = turn === 'w';
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2 self-start rounded-md border border-border bg-surface-2 px-3 py-2 text-[13px] font-medium text-ink',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-3 shrink-0 rounded-full border border-border-strong',
          white ? 'bg-white' : 'bg-black',
        )}
      />
      {white ? STR.board.turnWhite : STR.board.turnBlack}
    </p>
  );
}
