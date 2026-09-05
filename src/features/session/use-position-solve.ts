import { useEffect, useState, type CSSProperties } from 'react';
import type { Position } from '@/api/session';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/position-solver';


function hintSquareStyles(
  pieceHint: string | null,
  moveHint: string | null,
): Record<string, CSSProperties> {
  const styles: Record<string, CSSProperties> = {};
  if (pieceHint) {
    styles[pieceHint] = { boxShadow: 'inset 0 0 0 4px rgba(238, 242, 246, 0.55)' };
  }
  if (moveHint) {
    styles[moveHint.slice(0, 2)] = {
      boxShadow: 'inset 0 0 0 4px rgba(127, 167, 220, 0.7)',
    };
    styles[moveHint.slice(2, 4)] = {
      boxShadow: 'inset 0 0 0 4px rgba(83, 179, 131, 0.8)',
    };
  }
  return styles;
}


export function usePositionSolve(
  position: Position,
  onAttempt: (attempt: SolvedAttempt) => void,
) {
  const [pending, setPending] = useState<SolvedAttempt | null>(null);

  const handleFinish = (attempt: SolvedAttempt) => setPending(attempt);
  const solver = usePositionSolver(position, handleFinish);

  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => onAttempt(pending), 900);
    return () => window.clearTimeout(timer);
  }, [pending, onAttempt]);

  const squareStyles = hintSquareStyles(solver.pieceHint, solver.moveHint);

  return { ...solver, pending, squareStyles };
}
