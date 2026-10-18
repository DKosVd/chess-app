import { ARROW_COLORS } from '@/features/board/constants';
import type { BoardArrow } from '@/features/board/components/interactive-board';


const UCI_MOVE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;


export function arrowOfBookMove(uci: string): BoardArrow | null {
  const move = uci.trim().toLowerCase();
  if (!UCI_MOVE.test(move)) return null;
  return {
    startSquare: move.slice(0, 2),
    endSquare: move.slice(2, 4),
    color: ARROW_COLORS.primary,
  };
}
