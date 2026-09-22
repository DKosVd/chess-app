import type { KeyboardEvent, PointerEvent } from 'react';
import { MoveDiagonal2 } from 'lucide-react';
import { STR } from '@/ui/strings';
import { BOARD_SIZE_MAX_PX, BOARD_SIZE_MIN_PX } from './board-size';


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
    <div
      role="separator"
      aria-label={STR.board.resize}
      aria-valuenow={size ?? BOARD_SIZE_MAX_PX}
      aria-valuemin={BOARD_SIZE_MIN_PX}
      aria-valuemax={BOARD_SIZE_MAX_PX}
      tabIndex={0}
      title={STR.board.resizeHint}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onDoubleClick={onDoubleClick}
      className="absolute -right-2 -bottom-2 flex size-7 cursor-nwse-resize touch-none items-center justify-center rounded-md border border-border bg-surface text-ink-3 transition-colors hover:text-ink-2 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
    >
      <MoveDiagonal2 aria-hidden="true" className="size-4" />
    </div>
  );
}
