import { defaultPieces } from 'react-chessboard';
import type { PromotionPiece, Side } from './chess-utils';
import { cn } from '@/lib/cn';
import type { PieceRenderers } from '@/features/board-prefs/piece-sets';
import { STR } from '@/ui/strings';


export interface PromotionPickerProps {
  color: Side;
  
  pieces?: PieceRenderers;
  onPick: (piece: PromotionPiece) => void;
  onCancel: () => void;
}

const PIECES: { piece: PromotionPiece; label: string }[] = [
  { piece: 'q', label: STR.board.promotionQueen },
  { piece: 'r', label: STR.board.promotionRook },
  { piece: 'b', label: STR.board.promotionBishop },
  { piece: 'n', label: STR.board.promotionKnight },
];

export function PromotionPicker({ color, pieces, onPick, onCancel }: PromotionPickerProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={STR.board.promotion}
      onClick={onCancel}
      className="absolute inset-0 z-10 grid place-items-center bg-black/50"
    >
      <div
        role="group"
        
        aria-labelledby="promotion-title"
        onClick={(event) => event.stopPropagation()}
        className="flex flex-col items-center gap-3 rounded-xl border border-border-strong bg-surface p-3 shadow-[var(--shadow-2)] sm:p-4"
      >
        
        <p id="promotion-title" className="text-[13px] font-medium text-ink-2">
          {STR.board.promotion}
        </p>
        <div className="flex gap-2 sm:gap-3">
          {PIECES.map(({ piece, label }) => {
            const key = `${color}${piece.toUpperCase()}`;
            
            const render = pieces?.[key] ?? defaultPieces[key];
            return (
              <button
                key={piece}
                type="button"
                aria-label={label}
                onClick={() => onPick(piece)}
                className={cn(
                  
                  'grid h-16 w-16 place-items-center rounded-lg bg-surface-2 text-ink sm:h-20 sm:w-20',
                  'transition-colors hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
                )}
              >
                <span className="block h-11 w-11 sm:h-14 sm:w-14 [&_svg]:h-full [&_svg]:w-full">
                  {render ? render({}) : null}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-4 py-2 text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          {STR.board.promotionCancel}
        </button>
      </div>
    </div>
  );
}
