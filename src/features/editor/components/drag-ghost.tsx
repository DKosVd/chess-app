import { defaultPieces } from 'react-chessboard';
import type { BoardLook } from '@/features/board-prefs/utils/appearance';
import { sideOfPiece, type PieceCode } from '@/lib/board-setup';


export function DragGhost({
  piece,
  x,
  y,
  look,
}: {
  
  piece: PieceCode;
  
  x: number;
  y: number;
  
  look: BoardLook;
}) {
  const renderers = look.pieces ?? defaultPieces;
  
  const key = `${sideOfPiece(piece)}${piece.toUpperCase()}`;

  return (
    <span
      aria-hidden="true"
      data-drag-ghost=""
      className="pointer-events-none fixed z-50 size-10 -translate-x-1/2 -translate-y-1/2"
      style={{ left: x, top: y }}
    >
      <span
        className="flex size-10 items-center justify-center overflow-hidden rounded-md opacity-90 shadow-[var(--shadow-1)]"
        style={{ backgroundColor: look.light }}
      >
        <span className="size-8">{renderers[key]?.({})}</span>
      </span>
    </span>
  );
}
