import { useRef, type CSSProperties, type ReactNode } from 'react';
import { BoardFlipButton } from './board-flip-button';
import { BoardResizeHandle } from './board-resize-handle';
import { BoardSettingsMenu } from './board-settings-menu';
import type { Side } from '@/features/board/utils/chess-utils';
import { TurnHint } from './turn-hint';
import type { BoardFlipState } from '@/features/board/hooks/use-board-flip';
import { useBoardResize } from '@/features/board/hooks/use-board-resize';
import { cn } from '@/lib/cn';




export const BOARD_COLUMN =
  'lg:grid-cols-[min(calc(100dvh_-_3rem),calc(100%_-_23.5rem))_minmax(22rem,26rem)]';


export const BOARD_COLUMN_WIDE =
  'lg:grid-cols-[min(calc(100dvh_-_3rem),calc(100%_-_27.5rem))_minmax(26rem,30rem)]';


export const BOARD_COLUMN_BACK =
  'lg:grid-cols-[minmax(2.75rem,6rem)_min(calc(100dvh_-_3rem),calc(100%_-_27.75rem))_minmax(22rem,26rem)]';
export const BOARD_COLUMN_WIDE_BACK =
  'lg:grid-cols-[minmax(2.75rem,6rem)_min(calc(100dvh_-_3rem),calc(100%_-_31.75rem))_minmax(26rem,30rem)]';


export type PanelWidth = 'default' | 'wide';


export const BOARD_GRID =
  'grid grid-cols-1 items-start gap-4 lg:min-h-[calc(100dvh-2rem)] lg:grid-rows-[auto_minmax(0,1fr)] lg:justify-center lg:gap-x-6';


const LAYOUT_CELLS = {
  plain: {
    board:
      'w-full min-w-0 max-w-[min(100%,calc(100dvh-3rem))] justify-self-center lg:sticky lg:top-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start',
    
    side: 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1',
    
    panel: 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-2',
  },
  rail: {
    
    back: 'flex min-w-0 flex-col lg:sticky lg:top-4 lg:col-start-1 lg:row-start-1',
    board:
      'w-full min-w-0 max-w-[min(100%,calc(100dvh-3rem))] justify-self-center lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start',
    side: 'flex min-w-0 flex-col gap-3 lg:col-start-3 lg:row-start-1',
    panel: 'flex min-w-0 flex-col gap-3 lg:col-start-3 lg:row-start-2',
  },
} as const;


function columnsFor(panelWidth: PanelWidth, back: boolean): string {
  if (panelWidth === 'wide') return back ? BOARD_COLUMN_WIDE_BACK : BOARD_COLUMN_WIDE;
  return back ? BOARD_COLUMN_BACK : BOARD_COLUMN;
}

export function BoardLayout({
  header,
  turn,
  board,
  panel,
  back,
  flip,
  panelWidth = 'default',
  className,
}: {
  
  header?: ReactNode;
  
  turn: Side | null;
  
  board: ReactNode;
  
  panel: ReactNode;
  
  back?: ReactNode;
  
  flip?: BoardFlipState;
  
  panelWidth?: PanelWidth;
  className?: string;
}) {
  
  const boxRef = useRef<HTMLDivElement | null>(null);
  const resize = useBoardResize(boxRef);
  const boardStyle: CSSProperties | undefined =
    resize.size === null ? undefined : { width: resize.size };
  const cells = back ? LAYOUT_CELLS.rail : LAYOUT_CELLS.plain;

  return (
    <div
      data-play-layout=""
      className={cn(
        
        
        BOARD_GRID,
        columnsFor(panelWidth, Boolean(back)),
        className,
      )}
      data-play-panel-width={panelWidth}
    >
      {back ? (
        <div data-play-back="" className={LAYOUT_CELLS.rail.back}>
          {back}
        </div>
      ) : null}
      {header || turn || flip ? (
        <div data-play-meta="" className={cells.side}>
          
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">{header}</div>
            <div className="flex shrink-0 items-center gap-1">
              
              {flip ? <BoardFlipButton flipped={flip.flipped} onFlip={flip.flip} /> : null}
              <BoardSettingsMenu flipped={flip?.flipped} onFlip={flip?.flip} />
            </div>
          </div>
          {turn ? <TurnHint turn={turn} /> : null}
        </div>
      ) : null}
      <div data-play-board="" className={cells.board}>
        
        <div
          ref={boxRef}
          data-play-board-box=""
          style={boardStyle}
          className="relative w-full max-w-full"
        >
          {board}
          <BoardResizeHandle
            size={resize.size}
            onPointerDown={resize.onPointerDown}
            onKeyDown={resize.onKeyDown}
            onDoubleClick={resize.onReset}
          />
        </div>
      </div>
      <div data-play-panel="" className={cells.panel}>
        {panel}
      </div>
    </div>
  );
}
