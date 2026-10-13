import { useState } from 'react';
import type { SolutionLine } from '@/features/board/utils/solution';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/utils/position-solver';


export function useReviewTaskSolve(line: SolutionLine) {
  const [finished, setFinished] = useState<SolvedAttempt | null>(null);

  const solver = usePositionSolver(line, setFinished);

  const solved = finished !== null && finished.result !== 'SKIPPED';

  return { ...solver, finished, solved };
}
