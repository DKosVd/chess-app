import { useState } from 'react';
import type { Position } from '@/api/session';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/position-solver';


export function useReviewTaskSolve(position: Position) {
  const [finished, setFinished] = useState<SolvedAttempt | null>(null);

  const solver = usePositionSolver(position, setFinished);

  const solved = finished !== null && finished.result !== 'SKIPPED';

  
  const submit = () => {
    
  };

  return { ...solver, finished, solved, submit };
}
