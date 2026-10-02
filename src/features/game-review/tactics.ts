import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';




export const PIECE_VALUE: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 99,
};


export function netGain(chess: Chess, to: Square): number {
  const captures = chess
    .moves({ verbose: true })
    .filter((move) => move.to === to && move.isCapture());
  if (captures.length === 0) return 0;

  
  
  let cheapest = captures[0];
  for (const move of captures) {
    if (PIECE_VALUE[move.piece] < PIECE_VALUE[cheapest.piece]) cheapest = move;
  }
  
  
  const victimValue = PIECE_VALUE[captures[0].captured!];

  const next = new Chess(chess.fen());
  next.move({ from: cheapest.from, to: cheapest.to, promotion: cheapest.promotion });
  return Math.max(0, victimValue - netGain(next, to));
}


export function isSacrifice(before: Chess, move: Move): boolean {
  const after = new Chess(before.fen());
  after.move({ from: move.from, to: move.to, promotion: move.promotion });
  
  const placed = after.get(move.to)!;
  const gained = move.captured ? PIECE_VALUE[move.captured] : 0;
  return PIECE_VALUE[placed.type] > gained && netGain(after, move.to) > 0;
}


export interface AttackedPiece {
  square: Square;
  type: PieceSymbol;
}


export interface ForkInfo {
  targets: readonly AttackedPiece[];
  
  royal: boolean;
}


export interface HangingPiece {
  square: Square;
  type: PieceSymbol;
  gain: number;
}


function opponentOf(color: Color): Color {
  return color === 'w' ? 'b' : 'w';
}


export function kingSquare(chess: Chess, color: Color): Square {
  return chess.findPiece({ type: 'k', color })[0];
}


function attackedValuable(chess: Chess, from: Square, color: Color): AttackedPiece[] {
  const targets: AttackedPiece[] = [];
  for (const row of chess.board()) {
    for (const cell of row) {
      if (!cell || cell.color === color || cell.type === 'p') continue;
      if (chess.attackers(cell.square, color).includes(from)) {
        targets.push({ square: cell.square, type: cell.type });
      }
    }
  }
  return targets;
}


export function detectFork(chess: Chess, from: Square, color: Color): ForkInfo | null {
  const targets = attackedValuable(chess, from, color);
  const king = targets.find((target) => target.type === 'k');
  const rest = targets.filter((target) => target.type !== 'k');
  if (king && rest.length > 0) return { targets, royal: true };
  if (rest.length >= 2) return { targets: rest, royal: false };
  return null;
}


function rayDirections(type: PieceSymbol): readonly (readonly [number, number])[] {
  const diagonals = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ] as const;
  const straights = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const;
  if (type === 'b') return diagonals;
  if (type === 'r') return straights;
  return [...diagonals, ...straights];
}


export function detectPin(chess: Chess, from: Square, color: Color): AttackedPiece | null {
  const piece = chess.get(from);
  if (!piece || (piece.type !== 'b' && piece.type !== 'r' && piece.type !== 'q')) return null;

  const file = from.charCodeAt(0) - 97;
  const rank = 8 - Number(from[1]);

  for (const [dr, df] of rayDirections(piece.type)) {
    let blocker: AttackedPiece | null = null;
    for (let r = rank + dr, f = file + df; r >= 0 && r < 8 && f >= 0 && f < 8; r += dr, f += df) {
      const square = `${String.fromCharCode(97 + f)}${8 - r}` as Square;
      const found = chess.get(square);
      if (!found) continue;
      
      if (blocker) {
        if (found.color !== color && found.type === 'k') return blocker;
        break;
      }
      
      if (found.color === color) break;
      blocker = { square, type: found.type };
    }
  }
  return null;
}


export function detectDiscoveredCheck(
  before: Chess,
  after: Chess,
  color: Color,
  to: Square,
): boolean {
  const king = kingSquare(after, opponentOf(color));
  
  
  if (after.attackers(king, color).includes(to)) return false;
  return after.isAttacked(king, color) && !before.isAttacked(king, color);
}


export function isPassedPawn(chess: Chess, square: Square, color: Color): boolean {
  const piece = chess.get(square);
  if (!piece || piece.type !== 'p' || piece.color !== color) return false;

  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]);
  const step = color === 'w' ? 1 : -1;
  for (let r = rank + step; r >= 1 && r <= 8; r += step) {
    for (let f = Math.max(0, file - 1); f <= Math.min(7, file + 1); f += 1) {
      const ahead = chess.get(`${String.fromCharCode(97 + f)}${r}` as Square);
      if (ahead?.type === 'p' && ahead.color !== color) return false;
    }
  }
  return true;
}


export function detectHangingPiece(chess: Chess): HangingPiece | null {
  let best: HangingPiece | null = null;
  for (const move of chess.moves({ verbose: true })) {
    
    if (!move.captured || move.captured === 'k' || PIECE_VALUE[move.captured] < 3) continue;
    const gain = netGain(chess, move.to);
    if (gain > 0 && (!best || gain > best.gain)) {
      best = { square: move.to, type: move.captured, gain };
    }
  }
  return best;
}
