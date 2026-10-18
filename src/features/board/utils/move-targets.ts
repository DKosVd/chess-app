import type { CSSProperties } from 'react';
import { castlingRookOf, legalMoveKinds, legalTargets } from './chess-utils';




export interface LastMove {
  from: string;
  to: string;
}


export function lastMoveOf(
  moves: readonly { uci: string }[],
  ply: number | null = null,
): LastMove | null {
  const count = ply === null ? moves.length : Math.max(0, Math.min(ply, moves.length));
  const move = count > 0 ? moves[count - 1] : undefined;
  return move ? lastMoveOfUci(move.uci) : null;
}


export function lastMoveOfUci(uci: string | null | undefined): LastMove | null {
  if (!uci || uci.length < 4) return null;
  return { from: uci.slice(0, 2), to: uci.slice(2, 4) };
}


export function lastMoveSquareStyles(last: LastMove | null): Record<string, CSSProperties> {
  if (!last) return {};
  const style: CSSProperties = { backgroundColor: 'var(--board-active-soft)' };
  return { [last.from]: style, [last.to]: style };
}


export function targetSquareStyle(kind: string | undefined): CSSProperties {
  if (kind === 'capture') return { backgroundColor: 'var(--board-active)' };
  if (kind === 'castle') return { backgroundColor: 'var(--board-active-soft)' };
  return { backgroundImage: 'radial-gradient(circle, var(--board-dot) 0 18%, transparent 22%)' };
}


export function targetSquareStyles(fen: string, from: string): Record<string, CSSProperties> {
  const kinds = legalMoveKinds(fen, from);
  const styles: Record<string, CSSProperties> = {};
  for (const target of legalTargets(fen, from)) {
    if (target === from) continue;
    styles[target] = targetSquareStyle(kinds[target]);
    
    
    
    const rook = castlingRookOf(fen, from, target);
    if (rook) styles[rook] = targetSquareStyle('castle');
  }
  return styles;
}
