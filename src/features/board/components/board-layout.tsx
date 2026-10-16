import { useRef, type CSSProperties, type ReactNode } from 'react';
import { BoardActionsProvider } from './board-actions';
import { BoardResizeHandle } from './board-resize-handle';
import type { Side } from '@/features/board/utils/chess-utils';
import { TurnHint } from './turn-hint';
import type { BoardFlipState } from '@/features/board/hooks/use-board-flip';
import { useBoardResize } from '@/features/board/hooks/use-board-resize';
import { cn } from '@/lib/cn';






export const BOARD_COLUMN =
  'lg:grid-cols-[11rem_min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_36rem))_minmax(22rem,26rem)]';


export const BOARD_COLUMN_VIDEO =
  'lg:grid-cols-[11rem_min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_36rem))_minmax(22rem,50%)]';

export const BOARD_COLUMN_TOOL =
  'lg:grid-cols-[minmax(4.5rem,5rem)_min(max(420px,calc(100dvh_-_3rem)),calc(100%_-_30rem))_minmax(22rem,26rem)]';


export const BOARD_GRID =
  'grid grid-cols-1 items-start gap-4 lg:min-h-[calc(100dvh-2rem)] lg:grid-rows-[auto_minmax(0,1fr)] lg:justify-center lg:gap-x-6';


const LAYOUT_CELLS = {
  
  rail: 'flex w-full flex-col gap-4 lg:sticky lg:top-4 lg:col-start-1 lg:row-start-1 lg:self-start',
  
  meta: 'order-last w-full min-w-0 lg:order-none lg:w-40 lg:sticky lg:top-4 lg:col-start-1 lg:row-start-2 lg:self-start',
  
  side: 'flex min-w-0 flex-col gap-3 lg:col-start-3 lg:row-span-2 lg:row-start-1',
  
  board:
    'w-full min-w-0 max-w-[min(100%,max(420px,calc(100dvh-3rem)))] justify-self-center lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start',
  
  panel: 'flex min-w-0 flex-col gap-3',
  
  below: 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-3',
} as const;


const TOOL_CELL = 'min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start';


function columnsFor(tool: boolean, video: boolean): string {
  
  
  
  if (tool) return BOARD_COLUMN_TOOL;
  return video ? BOARD_COLUMN_VIDEO : BOARD_COLUMN;
}

export function BoardLayout({
  header,
  turn,
  board,
  panel,
  below,
  back,
  meta,
  tool,
  flip,
  videoPanel = false,
  className,
}: {
  
  header?: ReactNode;
  
  turn: Side | null;
  
  board: ReactNode;
  
  panel: ReactNode;
  
  below?: ReactNode;
  
  back?: ReactNode;
  
  meta?: ReactNode;
  
  tool?: ReactNode;
  
  
  videoPanel?: boolean;
  flip?: BoardFlipState;
  className?: string;
}) {
  
  const boxRef = useRef<HTMLDivElement | null>(null);
  const resize = useBoardResize(boxRef);
  const boardStyle: CSSProperties | undefined =
    resize.size === null ? undefined : { width: resize.size };
  
  
  const cells = LAYOUT_CELLS;
  
  
  const headerLeft = !tool;
  const headerBlock = header ? (
    <div data-play-header="" className="min-w-0">
      {header}
    </div>
  ) : null;
  return (
    
    <BoardActionsProvider flip={flip}>
      <div
        data-play-layout=""
        className={cn(
          
          
          BOARD_GRID,
          columnsFor(Boolean(tool), videoPanel),
          className,
        )}
      >
        
        {tool ? (
          <div data-play-tool="" className={TOOL_CELL}>
            {tool}
          </div>
        ) : null}
        
        {back || (headerLeft && headerBlock) ? (
          <div data-play-back="" className={cells.rail}>
            {back}
            {headerLeft ? headerBlock : null}
          </div>
        ) : null}
        
        {meta ? (
          <div data-play-board-meta="" className={cells.meta}>
            {meta}
          </div>
        ) : null}
        
        <div className={cells.side}>
          {turn || (!headerLeft && header) ? (
            <div data-play-meta="" className="flex min-w-0 flex-col gap-3">
              {headerLeft ? null : <div className="min-w-0">{header}</div>}
              {turn ? <TurnHint turn={turn} /> : null}
            </div>
          ) : null}
          <div data-play-panel="" className={cells.panel}>
            {panel}
          </div>
        </div>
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
        
        {below ? (
          <div data-play-board-below="" className={cells.below}>
            {below}
          </div>
        ) : null}
      </div>
    </BoardActionsProvider>
  );
}
