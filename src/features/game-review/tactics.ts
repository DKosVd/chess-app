import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';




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
