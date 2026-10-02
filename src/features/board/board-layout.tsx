import { useRef, type CSSProperties, type ReactNode } from 'react';
import { BoardResizeHandle } from './board-resize-handle';
import { BoardSettingsMenu } from './board-settings-menu';
import type { Side } from './chess-utils';
import { TurnHint } from './turn-hint';
import type { BoardFlipState } from './use-board-flip';
import { useBoardResize } from './use-board-resize';
import { cn } from '@/lib/cn';




export const BOARD_COLUMN = 'lg:grid-cols-[min(calc(100dvh_-_3rem),calc(100%_-_19.5rem))_18rem]';


export const BOARD_COLUMN_WIDE =
  'lg:grid-cols-[min(calc(100dvh_-_3rem),calc(100%_-_22.5rem))_21rem]';


export type PanelWidth = 'default' | 'wide';


export const BOARD_GRID =
  'grid grid-cols-1 items-start gap-4 lg:min-h-[calc(100dvh-2rem)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-6 lg:justify-center';


export const BOARD_GRID_FIXED =
  'grid grid-cols-1 items-start gap-4 lg:h-[calc(100dvh-2rem)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-6 lg:justify-center';


export const BOARD_CELL =
  'w-full min-w-0 max-w-[min(100%,calc(100dvh-3rem))] justify-self-center lg:sticky lg:top-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start';


export const SIDE_CELL = 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1';


export const PANEL_CELL = 'flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-2';


export const PANEL_CELL_SCROLL =
  'lg:min-h-0 lg:self-stretch lg:overflow-y-auto lg:overscroll-contain lg:pr-1';

export function BoardLayout({
  header,
  turn,
  board,
  panel,
  flip,
  panelWidth = 'default',
  panelScroll = false,
  className,
}: {
  
  header?: ReactNode;
  
  turn: Side | null;
  
  board: ReactNode;
  
  panel: ReactNode;
  
  flip?: BoardFlipState;
  
  panelWidth?: PanelWidth;
  
  panelScroll?: boolean;
  className?: string;
}) {
  
  const boxRef = useRef<HTMLDivElement | null>(null);
  const resize = useBoardResize(boxRef);
  const boardStyle: CSSProperties | undefined =
    resize.size === null ? undefined : { width: resize.size };

  return (
    <div
      data-play-layout=""
      className={cn(
        
        
        panelScroll ? BOARD_GRID_FIXED : BOARD_GRID,
        panelWidth === 'wide' ? BOARD_COLUMN_WIDE : BOARD_COLUMN,
        className,
      )}
      data-play-panel-width={panelWidth}
    >
      {header || turn ? (
        <div data-play-meta="" className={SIDE_CELL}>
          
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">{header}</div>
            
            <BoardSettingsMenu flipped={flip?.flipped} onFlip={flip?.flip} />
          </div>
          {turn ? <TurnHint turn={turn} /> : null}
        </div>
      ) : null}
      <div data-play-board="" className={BOARD_CELL}>
        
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
      <div
        data-play-panel=""
        data-play-panel-scroll={panelScroll ? 'true' : undefined}
        className={cn(PANEL_CELL, panelScroll && PANEL_CELL_SCROLL)}
      >
        {panel}
      </div>
    </div>
  );
}
