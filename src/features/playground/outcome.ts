import { Chess } from 'chess.js';
import type { Side } from '@/features/board/chess-utils';




export type FightReason =
  | 'checkmate'
  | 'stalemate'
  | 'repetition'
  | 'fifty'
  | 'material'
  | 'resign';


export interface FightOutcome {
  kind: 'win' | 'loss' | 'draw';
  reason: FightReason;
}


export function outcomeOf(chess: Chess, playerSide: Side): FightOutcome | null {
  if (chess.isCheckmate()) {
    
    return { kind: chess.turn() === playerSide ? 'loss' : 'win', reason: 'checkmate' };
  }
  if (chess.isStalemate()) return { kind: 'draw', reason: 'stalemate' };
  if (chess.isInsufficientMaterial()) return { kind: 'draw', reason: 'material' };
  if (chess.isDrawByFiftyMoves()) return { kind: 'draw', reason: 'fifty' };
  if (chess.isThreefoldRepetition()) return { kind: 'draw', reason: 'repetition' };
  return null;
}


export function resignOutcome(): FightOutcome {
  return { kind: 'win', reason: 'resign' };
}


export function outcomeOfLine(
  startFen: string,
  sans: readonly string[],
  playerSide: Side,
): FightOutcome | null {
  const chess = new Chess(startFen);
  for (const san of sans) {
    try {
      chess.move(san);
    } catch {
      return null;
    }
  }
  return outcomeOf(chess, playerSide);
}
