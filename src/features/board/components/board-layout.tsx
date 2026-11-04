import { useRef, type CSSProperties, type ReactNode } from 'react';
import { BoardActionsProvider, BoardActionsRow } from './board-actions';
import { BoardResizeHandle } from './board-resize-handle';
import type { Side } from '@/features/board/utils/chess-utils';
import { TurnHint } from './turn-hint';
import type { BoardFlipState } from '@/features/board/hooks/use-board-flip';
import { useBoardResize } from '@/features/board/hooks/use-board-resize';
import { cn } from '@/lib/cn';




export const BOARD_COLUMN =
  'lg:grid-cols-[min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_25.5rem))_minmax(24rem,30rem)]';


export const BOARD_COLUMN_VIDEO =
  'lg:grid-cols-[min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_25.5rem))_minmax(24rem,50%)]';


export const BOARD_COLUMN_BACK_VIDEO =
  'lg:grid-cols-[minmax(2.75rem,6rem)_min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_29.75rem))_minmax(24rem,50%)]';


export const BOARD_COLUMN_BACK =
  'lg:grid-cols-[minmax(2.75rem,6rem)_min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_29.75rem))_minmax(24rem,30rem)]';


export const BOARD_COLUMN_META =
  'lg:grid-cols-[minmax(min-content,10rem)_min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_37rem))_minmax(24rem,30rem)]';


export const BOARD_COLUMN_TOOL =
  'lg:grid-cols-[minmax(4.5rem,5rem)_min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_32rem))_minmax(24rem,30rem)]';


export const BOARD_GRID =
  'grid grid-cols-1 items-start gap-4 lg:min-h-[calc(100dvh-2rem)] lg:grid-rows-[auto_minmax(0,1fr)] lg:justify-center lg:gap-x-6';


const STICKY_BOARD = 'lg:sticky lg:top-4';


const LAYOUT_CELLS = {
  plain: {
    board:
      'w-full min-w-0 max-w-[min(100%,max(420px,calc(100dvh-3rem)))] justify-self-center lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start',
    
    side: 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1',
    
    panel: 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-2',
    
    below: 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-3',
  },
  rail: {
    
    rail: 'contents lg:sticky lg:top-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-4 lg:self-start',
    
    back: 'min-w-0 max-lg:hidden lg:flex-none',
    meta: 'order-last w-full min-w-0 lg:order-none lg:w-40 lg:flex-none',
    board:
      'w-full min-w-0 max-w-[min(100%,max(420px,calc(100dvh-3rem)))] justify-self-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start',
    side: 'flex min-w-0 flex-col gap-3 lg:col-start-3 lg:row-start-1',
    panel: 'flex min-w-0 flex-col gap-3 lg:col-start-3 lg:row-start-2',
    
    below: 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-3',
  },
} as const;


const TOOL_CELL = 'min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start';


function columnsFor(back: boolean, meta: boolean, tool: boolean, video: boolean): string {
  
  
  
  if (meta) return BOARD_COLUMN_META;
  if (tool) return BOARD_COLUMN_TOOL;
  if (back) return video ? BOARD_COLUMN_BACK_VIDEO : BOARD_COLUMN_BACK;
  return video ? BOARD_COLUMN_VIDEO : BOARD_COLUMN;
}

export function BoardLayout({
  header,
  turn,
  turnAction,
  turnSpace = false,
  verdict,
  board,
  panel,
  below,
  back,
  meta,
  tool,
  flip,
  videoPanel = false,
  listView = false,
  actionsExtra,
  className,
}: {
  
  header?: ReactNode;
  
  turn: Side | null;
  
  turnAction?: ReactNode;
  
  turnSpace?: boolean;
  
  verdict?: ReactNode;
  
  board: ReactNode;
  
  panel: ReactNode;
  
  below?: ReactNode;
  
  back?: ReactNode;
  
  meta?: ReactNode;
  
  tool?: ReactNode;
  
  
  videoPanel?: boolean;
  
  listView?: boolean;
  
  actionsExtra?: ReactNode;
  flip?: BoardFlipState;
  className?: string;
}) {
  
  const boxRef = useRef<HTMLDivElement | null>(null);
  const resize = useBoardResize(boxRef);
  const boardStyle: CSSProperties | undefined =
    resize.size === null ? undefined : { width: resize.size };
  const cells = back || meta || tool ? LAYOUT_CELLS.rail : LAYOUT_CELLS.plain;
  return (
    
    <BoardActionsProvider flip={flip}>
      <div
        data-play-layout=""
        className={cn(
          
          
          
          BOARD_GRID,
          columnsFor(Boolean(back), Boolean(meta), Boolean(tool), videoPanel),
          className,
        )}
      >
        
        {tool ? (
          <div data-play-tool="" className={TOOL_CELL}>
            {tool}
          </div>
        ) : null}
        
        {back || meta ? (
          <div className={LAYOUT_CELLS.rail.rail}>
            {back ? (
              <div data-play-back="" className={LAYOUT_CELLS.rail.back}>
                {back}
              </div>
            ) : null}
            {meta ? (
              <div data-play-board-meta="" className={LAYOUT_CELLS.rail.meta}>
                {meta}
              </div>
            ) : null}
          </div>
        ) : null}
        {header || turn || verdict ? (
          <div data-play-meta="" className={cells.side}>
            
            <div className="min-w-0">{header}</div>
            {turnSpace || turn || verdict ? (
              <div
                className={
                  turnSpace ? 'flex min-h-10 items-center gap-2' : 'flex items-center gap-2'
                }
              >
                
                <div className="min-w-0 flex-1">
                  {verdict ?? (turn ? <TurnHint turn={turn} /> : null)}
                </div>
                {turnAction && !verdict ? <div className="shrink-0">{turnAction}</div> : null}
              </div>
            ) : null}
          </div>
        ) : null}
        <div data-play-board="" className={cn(cells.board, !below && STICKY_BOARD)}>
          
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
        
        {below ? (
          <div data-play-board-below="" className={cells.below}>
            {below}
          </div>
        ) : null}
        <div data-play-panel="" className={cells.panel}>
          {panel}
          
          <BoardActionsRow listView={listView} extra={actionsExtra} />
        </div>
      </div>
    </BoardActionsProvider>
  );
}
