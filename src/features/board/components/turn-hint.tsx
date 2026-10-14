import { defaultPieces } from 'react-chessboard';
import type { ReactNode } from 'react';
import type { Side } from '@/features/board/utils/chess-utils';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const KING_OF: Record<Side, string> = { w: 'wK', b: 'bK' };


export function TurnHintStrip({
  turn,
  piece,
  className,
}: {
  turn: Side;
  
  piece: ReactNode;
  className?: string;
}) {
  const white = turn === 'w';
  return (
    <p
      className={cn(
        
        
        'flex items-center gap-3 rounded-md border border-border-strong bg-surface-2 px-3.5 py-3 text-base font-semibold text-ink',
        className,
      )}
    >
      <span
        aria-hidden="true"
        
        
        className="block size-9 shrink-0 [&_svg]:h-full [&_svg]:w-full"
      >
        {piece}
      </span>
      {white ? STR.board.turnWhite : STR.board.turnBlack}
    </p>
  );
}


export function TurnHint({ turn, className }: { turn: Side; className?: string }) {
  const look = useBoardLook();
  const king = KING_OF[turn];
  const render = look.pieces?.[king] ?? defaultPieces[king];

  return <TurnHintStrip turn={turn} piece={render ? render({}) : null} className={className} />;
}
