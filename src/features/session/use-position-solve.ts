import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Position } from '@/api/session';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/position-solver';
import { useEngineAnalysis } from '@/features/engine/use-engine-analysis';
import type { EngineAnalysisStatus } from '@/features/engine/use-engine-analysis';
import type { EngineEval } from '@/features/engine/engine-client';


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

const SKIP_ADVANCE_MS = 900;
const SOLVED_ADVANCE_MS = 650;


export function usePositionSolve(
  position: Position,
  onAttempt: (attempt: SolvedAttempt) => void,
  engineAfter = true,
) {
  const [pending, setPending] = useState<SolvedAttempt | null>(null);

  const handleFinish = (attempt: SolvedAttempt) => setPending(attempt);
  const solver = usePositionSolver(position, handleFinish);

  const solved = pending !== null && pending.result !== 'SKIPPED';
  const analysisFen = engineAfter && solved ? position.fen : null;
  const { status: analysisStatus, evaluation } = useEngineAnalysis(analysisFen);

  
  const firedRef = useRef(false);
  const fire = useCallback(
    (attempt: SolvedAttempt) => {
      if (firedRef.current) return;
      firedRef.current = true;
      onAttempt(attempt);
    },
    [onAttempt],
  );

  
  useEffect(() => {
    if (!pending) return;
    if (pending.result === 'SKIPPED' || !engineAfter) {
      const timer = window.setTimeout(() => fire(pending), SKIP_ADVANCE_MS);
      return () => window.clearTimeout(timer);
    }
    if (
      analysisStatus === 'ready' ||
      analysisStatus === 'unsupported' ||
      analysisStatus === 'error'
    ) {
      const timer = window.setTimeout(() => fire(pending), SOLVED_ADVANCE_MS);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [pending, analysisStatus, engineAfter, fire]);

  const advanceNow = useCallback(() => {
    if (!pending || firedRef.current) return;
    fire(pending);
  }, [pending, fire]);

  const squareStyles = hintSquareStyles(solver.pieceHint, solver.moveHint);

  return {
    ...solver,
    pending,
    squareStyles,
    analysisStatus: (solved ? analysisStatus : 'idle') as EngineAnalysisStatus,
    analysisEval: solved ? evaluation : null,
    advanceNow,
  };
}

export type { EngineAnalysisStatus, EngineEval };
