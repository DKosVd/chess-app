import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AnalysisTarget } from '@/features/analysis/constants';
import type { SolutionLine } from '@/features/board/solution';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/position-solver';
import { useEngineAnalysis } from '@/features/engine/use-engine-analysis';
import type { EngineAnalysisStatus } from '@/features/engine/use-engine-analysis';
import type { EngineEval } from '@/features/engine/engine-client';
import { pgnFromSans } from '@/lib/pgn';


const SKIP_ADVANCE_MS = 900;


const SOLVE_SUBMIT_MS = 400;


export interface PositionSolvePolicy {
  
  engineAfter?: boolean;
  
  mateWins?: boolean;
  
  warnAlternatives?: boolean;
  
  submitOnSolve?: boolean;
}


export function usePositionSolve(
  line: SolutionLine,
  onAttempt: (attempt: SolvedAttempt) => void,
  policy: PositionSolvePolicy = {},
) {
  const {
    engineAfter = true,
    mateWins = false,
    submitOnSolve = false,
    warnAlternatives = false,
  } = policy;
  const [pending, setPending] = useState<SolvedAttempt | null>(null);
  const [engineOn, setEngineOn] = useState(false);
  
  const [revealed, setRevealed] = useState(false);

  const handleFinish = (attempt: SolvedAttempt) => setPending(attempt);
  
  
  const solver = usePositionSolver(line, handleFinish, { mateWins, warnAlternatives });
  
  const { clearSelection } = solver;

  const solved = pending !== null && pending.result !== 'SKIPPED';
  
  const analysisFen = engineAfter && solved && engineOn ? line.fen : null;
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

  
  useEffect(() => {
    if (!submitOnSolve || !pending || pending.result === 'SKIPPED') return;
    const timer = window.setTimeout(() => fire(pending), SOLVE_SUBMIT_MS);
    return () => window.clearTimeout(timer);
  }, [submitOnSolve, pending, fire]);

  const advanceNow = useCallback(() => {
    if (!pending || firedRef.current) return;
    fire(pending);
  }, [pending, fire]);

  
  const toggleEngine = useCallback(() => {
    setEngineOn((on) => (solved ? !on : on));
  }, [solved]);

  
  const reveal = useCallback(() => {
    if (pending) return;
    clearSelection();
    setRevealed(true);
  }, [pending, clearSelection]);

  
  const analyzeTarget = useMemo<AnalysisTarget | null>(() => {
    if (!pending) return null;
    const sans = solver.moveHistory.map((move) => move.san);
    return sans.length > 0
      ? { fen: solver.fen, pgn: pgnFromSans(line.fen, sans) }
      : { fen: solver.fen };
  }, [pending, solver.fen, solver.moveHistory, line.fen]);

  return {
    ...solver,
    pending,
    revealed,
    reveal,
    engineOn: engineAfter && solved && engineOn,
    toggleEngine,
    analysisStatus: (solved && engineOn ? analysisStatus : 'idle') as EngineAnalysisStatus,
    analysisEval: solved && engineOn ? evaluation : null,
    analyzeTarget,
    advanceNow,
  };
}

export type { EngineAnalysisStatus, EngineEval };
