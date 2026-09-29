import type { Side } from '@/features/board/chess-utils';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';



export function TurnHint({ turn, className }: { turn: Side; className?: string }) {
  const white = turn === 'w';
  return (
    <p
      data-shape="turn"
      className={cn(
        'flex items-center gap-2.5 rounded-md border border-border-strong bg-surface-2 px-3 py-2.5 text-sm font-semibold text-ink',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-4 shrink-0 rounded-full border-2 border-ink-3',
          white ? 'bg-white' : 'bg-black',
        )}
      />
      {white ? STR.board.turnWhite : STR.board.turnBlack}
    </p>
  );
}
