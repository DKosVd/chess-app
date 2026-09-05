import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Position } from '@/api/session';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/position-solver';
import { useEngineAnalysis } from '@/features/engine/use-engine-analysis';
import type { EngineAnalysisStatus } from '@/features/engine/use-engine-analysis';
import type { EngineEval } from '@/features/engine/engine-client';


function boardSquareStyles(opts: {
  pieceHint: string | null;
  moveHint: string | null;
  selected: string | null;
  targets: string[];
}): Record<string, CSSProperties> {
  const styles: Record<string, CSSProperties> = {};
  const { pieceHint, moveHint, selected, targets } = opts;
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
  if (selected) {
    styles[selected] = { boxShadow: 'inset 0 0 0 4px rgba(127, 167, 220, 0.9)' };
  }
  
  for (const target of targets) {
    if (target === selected) continue;
    styles[target] = { boxShadow: 'inset 0 0 0 3px rgba(83, 179, 131, 0.45)' };
  }
  return styles;
}


const SKIP_ADVANCE_MS = 900;


export function usePositionSolve(
  position: Position,
  onAttempt: (attempt: SolvedAttempt) => void,
  engineAfter = true,
) {
  const [pending, setPending] = useState<SolvedAttempt | null>(null);
  const [engineOn, setEngineOn] = useState(false);

  const handleFinish = (attempt: SolvedAttempt) => setPending(attempt);
  const solver = usePositionSolver(position, handleFinish);

  const solved = pending !== null && pending.result !== 'SKIPPED';
  
  const analysisFen = engineAfter && solved && engineOn ? position.fen : null;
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
    if (!pending || pending.result !== 'SKIPPED') return;
    const timer = window.setTimeout(() => fire(pending), SKIP_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [pending, fire]);

  const advanceNow = useCallback(() => {
    if (!pending || firedRef.current) return;
    fire(pending);
  }, [pending, fire]);

  
  const toggleEngine = useCallback(() => {
    setEngineOn((on) => (solved ? !on : on));
  }, [solved]);

  const targets = solver.selectedFrom ? solver.targetsFor(solver.selectedFrom) : [];
  const squareStyles = boardSquareStyles({
    pieceHint: solver.pieceHint,
    moveHint: solver.moveHint,
    selected: solver.selectedFrom,
    targets,
  });

  return {
    ...solver,
    pending,
    squareStyles,
    engineOn: engineAfter && solved && engineOn,
    toggleEngine,
    analysisStatus: (solved && engineOn ? analysisStatus : 'idle') as EngineAnalysisStatus,
    analysisEval: solved && engineOn ? evaluation : null,
    advanceNow,
  };
}

export type { EngineAnalysisStatus, EngineEval };
