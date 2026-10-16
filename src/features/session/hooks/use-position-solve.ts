import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AnalysisTarget } from '@/features/analysis/constants';
import type { SolutionLine } from '@/features/board/utils/solution';
import { orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/utils/position-solver';
import { useEngineAnalysis } from '@/features/engine/hooks/use-engine-analysis';
import type { EngineAnalysisStatus } from '@/features/engine/hooks/use-engine-analysis';
import type { EngineEval } from '@/features/engine/utils/engine-client';


const SKIP_ADVANCE_MS = 900;


const SOLVE_SUBMIT_MS = 400;


export interface PositionSolvePolicy {
  
  engineAfter?: boolean;
  
  mateWins?: boolean;
  
  warnAlternatives?: boolean;
  
  submitOnSolve?: 'immediate' | 'delayed';
  
  sourcePgn?: string;
  
  freeHints?: number;
}


export function usePositionSolve(
  line: SolutionLine,
  onAttempt: (attempt: SolvedAttempt) => void,
  policy: PositionSolvePolicy = {},
) {
  const {
    sourcePgn,
    engineAfter = true,
    mateWins = false,
    submitOnSolve,
    warnAlternatives = false,
    freeHints,
  } = policy;
  const [pending, setPending] = useState<SolvedAttempt | null>(null);
  const [engineOn, setEngineOn] = useState(false);
  
  const [revealed, setRevealed] = useState(false);
  
  const [hintsExhausted, setHintsExhausted] = useState(false);
  
  const hintsTakenRef = useRef(0);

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
    
    
    if (submitOnSolve === 'immediate') {
      fire(pending);
      return;
    }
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

  
  const hint = useCallback(
    (apply: () => void) => {
      if (pending) return;
      if (freeHints === undefined || hintsTakenRef.current < freeHints) {
        hintsTakenRef.current += 1;
        apply();
        return;
      }
      setHintsExhausted(true);
      reveal();
    },
    [freeHints, pending, reveal],
  );
  const hintPiece = useCallback(() => hint(solver.hintPiece), [hint, solver.hintPiece]);
  const hintMove = useCallback(() => hint(solver.hintMove), [hint, solver.hintMove]);
  const hintWords = useCallback(() => hint(solver.hintWords), [hint, solver.hintWords]);

  
  const closedAttempt = useCallback(
    (): SolvedAttempt => ({
      ...solver.snapshot(),
      result: hintsExhausted ? 'FAILED' : 'SKIPPED',
    }),
    [hintsExhausted, solver.snapshot],
  );

  
  const analyzeTarget = useMemo<AnalysisTarget | null>(() => {
    if (!pending) return null;
    return {
      fen: solver.fen,
      ...(sourcePgn ? { pgn: sourcePgn } : {}),
      orientation: orientationForSide(turnOf(line.fen), false),
    };
  }, [pending, solver.fen, sourcePgn, line.fen]);

  return {
    ...solver,
    
    hintPiece,
    hintMove,
    hintWords,
    pending,
    revealed,
    hintsExhausted,
    reveal,
    closedAttempt,
    engineOn: engineAfter && solved && engineOn,
    toggleEngine,
    analysisStatus: (solved && engineOn ? analysisStatus : 'idle') as EngineAnalysisStatus,
    analysisEval: solved && engineOn ? evaluation : null,
    analyzeTarget,
    advanceNow,
  };
}

export type { EngineAnalysisStatus, EngineEval };
