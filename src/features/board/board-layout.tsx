import { useRef, type CSSProperties, type ReactNode } from 'react';
import { BoardFlipButton } from './board-flip-button';
import { BoardResizeHandle } from './board-resize-handle';
import { BoardSettingsMenu } from './board-settings-menu';
import { BoardSplitButton } from './board-split-button';
import { useBoardSplit } from './board-extras-store';
import type { Side } from './chess-utils';
import { TurnHint } from './turn-hint';
import type { BoardFlipState } from './use-board-flip';
import { useBoardResize } from './use-board-resize';
import { VideoPlayer } from '@/features/video/video-player';
import type { VideoSource } from '@/features/video/video-source';
import { cn } from '@/lib/cn';




export const BOARD_COLUMN =
  'lg:grid-cols-[min(calc(100dvh_-_3rem),calc(100%_-_19.5rem))_minmax(18rem,21rem)]';


export const BOARD_COLUMN_WIDE =
  'lg:grid-cols-[min(calc(100dvh_-_3rem),calc(100%_-_22.5rem))_minmax(21rem,24rem)]';


export const BOARD_COLUMN_BACK =
  'lg:grid-cols-[minmax(2.75rem,6rem)_min(calc(100dvh_-_3rem),calc(100%_-_23.75rem))_minmax(18rem,21rem)]';
export const BOARD_COLUMN_WIDE_BACK =
  'lg:grid-cols-[minmax(2.75rem,6rem)_min(calc(100dvh_-_3rem),calc(100%_-_26.75rem))_minmax(21rem,24rem)]';


export const BOARD_COLUMN_SPLIT =
  'lg:grid-cols-[min(calc(100dvh_-_3rem),calc(100%_-_28rem))_minmax(26rem,1fr)]';
export const BOARD_COLUMN_SPLIT_BACK =
  'lg:grid-cols-[minmax(2.75rem,6rem)_min(calc(100dvh_-_3rem),calc(100%_-_31.75rem))_minmax(26rem,1fr)]';


export const BOARD_GRID_SPLIT =
  'grid grid-cols-1 items-start gap-4 lg:h-[calc(100dvh-2rem)] lg:grid-rows-[minmax(0,1fr)] lg:gap-x-6';


export type PanelWidth = 'default' | 'wide';


export const BOARD_GRID =
  'grid grid-cols-1 items-start gap-4 lg:min-h-[calc(100dvh-2rem)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-6';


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


const LAYOUT_CELLS_SPLIT = {
  plain: 'flex h-full min-h-0 flex-col gap-3 lg:col-start-2',
  rail: 'flex h-full min-h-0 flex-col gap-3 lg:col-start-3',
} as const;


function columnsFor(panelWidth: PanelWidth, back: boolean): string {
  if (panelWidth === 'wide') return back ? BOARD_COLUMN_WIDE_BACK : BOARD_COLUMN_WIDE;
  return back ? BOARD_COLUMN_BACK : BOARD_COLUMN;
}


function splitColumns(back: boolean): string {
  return back ? BOARD_COLUMN_SPLIT_BACK : BOARD_COLUMN_SPLIT;
}


export interface BoardVideoPane {
  source: VideoSource | null | undefined;
  
  title: string;
  
  onRefresh?: (() => void) | undefined;
}

export function BoardLayout({
  header,
  turn,
  board,
  panel,
  video,
  back,
  flip,
  panelWidth = 'default',
  className,
}: {
  
  header?: ReactNode;
  
  turn: Side | null;
  
  board: ReactNode;
  
  panel: ReactNode;
  
  video?: BoardVideoPane;
  
  back?: ReactNode;
  
  flip?: BoardFlipState;
  
  panelWidth?: PanelWidth;
  className?: string;
}) {
  
  const boxRef = useRef<HTMLDivElement | null>(null);
  const resize = useBoardResize(boxRef);
  
  const { split, setSplit } = useBoardSplit();
  const canSplit = Boolean(video?.source);
  const splitOn = canSplit && split;
  const boardStyle: CSSProperties | undefined =
    resize.size === null ? undefined : { width: resize.size };
  const cells = back ? LAYOUT_CELLS.rail : LAYOUT_CELLS.plain;

  
  const meta = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">{header}</div>
        <div className="flex shrink-0 items-center gap-1">
          
          {canSplit ? <BoardSplitButton split={splitOn} onToggle={() => setSplit(!split)} /> : null}
          
          {flip ? <BoardFlipButton flipped={flip.flipped} onFlip={flip.flip} /> : null}
          <BoardSettingsMenu
            flipped={flip?.flipped}
            onFlip={flip?.flip}
            split={canSplit ? { split: splitOn, onToggle: () => setSplit(!split) } : undefined}
          />
        </div>
      </div>
      {turn ? <TurnHint turn={turn} /> : null}
    </>
  );

  return (
    <div
      data-play-layout=""
      data-play-split={splitOn ? '' : undefined}
      className={cn(
        
        
        splitOn ? BOARD_GRID_SPLIT : BOARD_GRID,
        splitOn ? splitColumns(Boolean(back)) : columnsFor(panelWidth, Boolean(back)),
        className,
      )}
      data-play-panel-width={panelWidth}
    >
      {back ? (
        <div data-play-back="" className={LAYOUT_CELLS.rail.back}>
          {back}
        </div>
      ) : null}
      {splitOn ? (
        
        
        <div
          data-play-split-column=""
          className={back ? LAYOUT_CELLS_SPLIT.rail : LAYOUT_CELLS_SPLIT.plain}
        >
          <div data-play-meta="" className="flex min-w-0 flex-col gap-3">
            {meta}
          </div>
          <VideoPlayer
            source={video?.source ?? null}
            title={video?.title ?? ''}
            onRefresh={video?.onRefresh}
            chrome="bare"
          />
          <div data-play-panel="" className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {panel}
          </div>
        </div>
      ) : (
        <>
          {header || turn || flip ? (
            <div data-play-meta="" className={cells.side}>
              {meta}
            </div>
          ) : null}
          <div data-play-panel="" className={cells.panel}>
            {panel}
          </div>
        </>
      )}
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
    </div>
  );
}
