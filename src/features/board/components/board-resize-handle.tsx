import { ArrowsOutSimple } from '@phosphor-icons/react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Tooltip } from '@/components/ui/tooltip';
import { STR } from '@/ui/strings';
import { BOARD_SIZE_MAX_PX, BOARD_SIZE_MIN_PX } from '@/features/board/utils/board-size';


export function BoardResizeHandle({
  size,
  onPointerDown,
  onKeyDown,
  onDoubleClick,
}: {
  
  size: number | null;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  
  onDoubleClick: () => void;
}) {
  return (
    <Tooltip label={STR.board.resizeHint} side="left">
      <div
        role="separator"
        aria-label={STR.board.resize}
        aria-valuenow={size ?? BOARD_SIZE_MAX_PX}
        aria-valuemin={BOARD_SIZE_MIN_PX}
        aria-valuemax={BOARD_SIZE_MAX_PX}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onDoubleClick={onDoubleClick}
        
        className="hit-target absolute -right-3.5 -bottom-3.5 z-10 flex size-6 cursor-nwse-resize touch-none items-end justify-end text-ink-2 transition-colors hover:text-ink max-lg:[--hit-min:100%] lg:-right-4 lg:-bottom-4 lg:size-7"
      >
        
        <span className="flex size-3.5 items-center justify-center rounded-[3px] border border-border-strong bg-surface shadow-[var(--shadow-1)]">
          <ArrowsOutSimple aria-hidden="true" className="size-2.5" />
        </span>
      </div>
    </Tooltip>
  );
}
