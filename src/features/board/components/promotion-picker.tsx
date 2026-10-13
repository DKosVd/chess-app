import { defaultPieces } from 'react-chessboard';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { PromotionPiece, Side } from '@/features/board/utils/chess-utils';
import { cn } from '@/lib/cn';
import type { PieceRenderers } from '@/features/board-prefs/utils/piece-sets';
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
    <Dialog
      open
      
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      
      <DialogContent overlay="soft">
        
        <DialogTitle>{STR.board.promotion}</DialogTitle>
        
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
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
                  
                  
                  'grid size-11 place-items-center rounded-lg bg-surface-2 text-ink sm:size-16 lg:size-20',
                  'transition-colors hover:bg-surface-3',
                )}
              >
                <span className="block size-8 sm:size-11 lg:size-14 [&_svg]:h-full [&_svg]:w-full">
                  {render ? render({}) : null}
                </span>
              </button>
            );
          })}
        </div>
        <DialogClose>
          <button
            type="button"
            className="rounded-md px-4 py-2 text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
          >
            {STR.board.promotionCancel}
          </button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
