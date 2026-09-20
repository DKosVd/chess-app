import type { ReactNode } from 'react';
import { BoardSettingsMenu } from './board-settings-menu';
import type { Side } from './chess-utils';
import { TurnHint } from './turn-hint';
import type { BoardFlipState } from './use-board-flip';
import { cn } from '@/lib/cn';




const BOARD_COLUMN = 'lg:grid-cols-[min(calc(100dvh_-_3rem),calc(100%_-_19.5rem))_18rem]';


const BOARD_CELL =
  'min-w-0 max-w-[min(100%,calc(100dvh-3rem))] justify-self-center lg:sticky lg:top-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start';


const SIDE_CELL = 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1';
const PANEL_CELL = 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-2';

export function BoardLayout({
  header,
  turn,
  board,
  panel,
  flip,
  className,
}: {
  
  header?: ReactNode;
  
  turn: Side | null;
  
  board: ReactNode;
  
  panel: ReactNode;
  
  flip?: BoardFlipState;
  className?: string;
}) {
  return (
    <div
      data-play-layout=""
      className={cn(
        
        
        'grid grid-cols-1 items-start gap-4 lg:min-h-[calc(100dvh-2rem)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-6 lg:justify-center',
        BOARD_COLUMN,
        className,
      )}
    >
      {header || turn ? (
        <div data-play-meta="" className={SIDE_CELL}>
          
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">{header}</div>
            {flip ? <BoardSettingsMenu flipped={flip.flipped} onFlip={flip.flip} /> : null}
          </div>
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
