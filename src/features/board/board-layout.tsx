import type { ReactNode } from 'react';
import type { Side } from './chess-utils';
import { TurnHint } from './turn-hint';
import { cn } from '@/lib/cn';




const BOARD_CELL =
  'min-w-0 max-w-[min(100%,calc(100dvh-9.5rem))] justify-self-center lg:col-start-1 lg:row-span-2 lg:row-start-1';


const SIDE_CELL = 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1';
const PANEL_CELL = 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-2';

export function BoardLayout({
  header,
  turn,
  board,
  panel,
  className,
}: {
  
  header?: ReactNode;
  
  turn: Side | null;
  
  board: ReactNode;
  
  panel: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-play-layout=""
      className={cn(
        'grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-6',
        className,
      )}
    >
      {header || turn ? (
        <div data-play-meta="" className={SIDE_CELL}>
          {header}
          {turn ? <TurnHint turn={turn} /> : null}
        </div>
      ) : null}
      <div data-play-board="" className={BOARD_CELL}>
        {board}
      </div>
      <div className={PANEL_CELL}>{panel}</div>
    </div>
  );
}
