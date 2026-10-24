import { useCallback, useEffect, useRef, useState } from 'react';
import { evaluatePosition } from '@/features/analysis/utils/evaluate-position';
import { isEngineSupported } from '@/features/engine/utils/engine-client';
import { analyzeReviewGame, type ReviewAnalysis } from '@/features/game-review/utils/classify-game';
import {
  DEFAULT_DEPTH,
  depthPolicy,
  positionBudgetMs,
  type AnalysisDepth,
} from '@/features/game-review/utils/depth';
import type { ReviewGame } from '@/features/game-review/utils/review-game';



export type ReviewRunStatus = 'idle' | 'running' | 'ready' | 'failed';

export interface GameReviewRun {
  status: ReviewRunStatus;
  
  done: number;
  total: number;
  
  stopped: boolean;
  
  supported: boolean;
  analysis: ReviewAnalysis | null;
  
  depth: AnalysisDepth;
  
  restored: boolean;
  
  depthKnown: boolean;
  
  dropped: number;
  
  budgetMs: number;
  start: (depth: AnalysisDepth) => void;
  
  retry: () => void;
  stop: () => void;
}

interface RunState {
  status: ReviewRunStatus;
  done: number;
  total: number;
  stopped: boolean;
  analysis: ReviewAnalysis | null;
  depth: AnalysisDepth;
  dropped: number;
  budgetMs: number;
  
  restored: boolean;
}

export function useGameReviewRun(
  game: ReviewGame,
  
  initial: { analysis: ReviewAnalysis; depth: AnalysisDepth | null } | null = null,
): GameReviewRun {
  const [state, setState] = useState<RunState>(() => ({
    status: initial ? 'ready' : 'idle',
    done: initial ? game.plies.length + 1 : 0,
    total: game.plies.length + 1,
    stopped: false,
    analysis: initial?.analysis ?? null,
    depth: initial?.depth ?? DEFAULT_DEPTH,
    dropped: 0,
    budgetMs: positionBudgetMs(initial?.depth ?? DEFAULT_DEPTH),
    restored: initial !== null,
  }));
  const abortRef = useRef<AbortController | null>(null);
  
  const runIdRef = useRef(0);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => (prev.status === 'running' ? { ...prev, stopped: true } : prev));
  }, []);

  const start = useCallback(
    (depth: AnalysisDepth) => {
      
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      runIdRef.current += 1;
      const runId = runIdRef.current;

      setState({
        status: 'running',
        done: 0,
        total: game.plies.length + 1,
        stopped: false,
        analysis: null,
        depth,
        dropped: 0,
        budgetMs: positionBudgetMs(depth),
        
        restored: false,
      });

      const policy = depthPolicy(depth);
      void analyzeReviewGame(
        game,
        (fen) => evaluatePosition(fen, policy, positionBudgetMs(depth), controller.signal),
        (progress) => {
          if (runIdRef.current !== runId) return;
          setState((prev) => ({ ...prev, done: progress.done, total: progress.total }));
        },
        controller.signal,
      )
        .then((analysis) => {
          if (runIdRef.current !== runId) return;
          
          
          
          const judged = analysis.moves.some((move) => move.label !== null);
          const aborted = controller.signal.aborted;
          
          
          const dropped = analysis.evaluations.filter((item) => item === null).length;
          setState((prev) => ({
            ...prev,
            status: judged ? 'ready' : aborted ? 'idle' : 'failed',
            analysis: judged ? analysis : null,
            dropped,
          }));
        })
        .catch(() => {
          if (runIdRef.current !== runId) return;
          setState((prev) => ({ ...prev, status: 'failed', analysis: null }));
        });
    },
    [game],
  );

  
  
  
  useEffect(() => () => abortRef.current?.abort(), []);

  
  const retry = useCallback(() => start(state.depth), [start, state.depth]);

  return {
    ...state,
    supported: isEngineSupported(),
    depthKnown: !state.restored || initial?.depth != null,
    start,
    retry,
    stop,
  };
}
