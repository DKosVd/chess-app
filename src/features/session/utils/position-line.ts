import type { Position } from '@/api/session';
import { sideOf } from '@/features/board/utils/chess-utils';
import { solutionFromPgn, type SolutionLine } from '@/features/board/utils/solution';


export function positionLine(position: Position): SolutionLine | null {
  
  
  
  
  return position.pgn
    ? solutionFromPgn(
        position.pgn,
        sideOf(position.sideToMove),
        position.fen,
        
        position.movesToSolve,
      )
    : null;
}
