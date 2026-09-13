import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Position } from '@/api/session';
import type { AnalysisHandoff } from '@/features/analysis/analysis-handoff';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/position-solver';
import { useEngineAnalysis } from '@/features/engine/use-engine-analysis';
import type { EngineAnalysisStatus } from '@/features/engine/use-engine-analysis';
import type { EngineEval } from '@/features/engine/engine-client';
import { pgnFromSans } from '@/lib/pgn';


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

  
  const analyzeHandoff = useMemo<AnalysisHandoff | null>(() => {
    if (!pending) return null;
    const sans = solver.moveHistory.map((move) => move.san);
    return sans.length > 0
      ? { fen: solver.fen, pgn: pgnFromSans(position.fen, sans) }
      : { fen: solver.fen };
  }, [pending, solver.fen, solver.moveHistory, position.fen]);

  return {
    ...solver,
    pending,
    engineOn: engineAfter && solved && engineOn,
    toggleEngine,
    analysisStatus: (solved && engineOn ? analysisStatus : 'idle') as EngineAnalysisStatus,
    analysisEval: solved && engineOn ? evaluation : null,
    analyzeHandoff,
    advanceNow,
  };
}

export type { EngineAnalysisStatus, EngineEval };
