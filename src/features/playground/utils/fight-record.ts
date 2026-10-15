import { Chess } from 'chess.js';
import type { Side } from '@/features/board/utils/chess-utils';
import type { FightSnapshot } from '@/features/playground/hooks/fight-store';




export interface FightMove {
  from: string;
  to: string;
  promotion?: string;
}


export function moveUciOf(move: FightMove): string {
  return `${move.from}${move.to}${move.promotion ?? ''}`;
}


export function uciLineOf(startFen: string, sans: readonly string[]): string[] {
  const chess = new Chess(startFen);
  const ucis: string[] = [];
  for (const san of sans) {
    let move: FightMove | null = null;
    try {
      move = chess.move(san);
    } catch {
      break;
    }
    ucis.push(moveUciOf(move));
  }
  return ucis;
}


export function snapshotOf(
  bossId: string,
  fen: string,
  side: Side,
  ucis: readonly string[],
  undone: boolean,
): FightSnapshot {
  return { bossId, fen, side, moves: [...ucis], undone };
}


export function resumeFightFor(
  fight: FightSnapshot | null,
  bossId: string,
): { fen: string | null; side: Side | null; moves: string[]; undone: boolean } {
  if (!fight || fight.bossId !== bossId) return { fen: null, side: null, moves: [], undone: false };
  return { fen: fight.fen, side: fight.side, moves: [...fight.moves], undone: fight.undone };
}


export function fightPgnOf(startFen: string, sans: readonly string[]): string | null {
  const chess = new Chess(startFen);
  for (const san of sans) {
    try {
      chess.move(san);
    } catch {
      return null;
    }
  }
  return chess.pgn();
}
