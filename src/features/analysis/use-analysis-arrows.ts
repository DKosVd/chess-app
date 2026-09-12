import { useMemo } from 'react';
import { parseUci } from '@/features/board/chess-utils';
import type { BoardArrow } from '@/features/board/interactive-board';
import type { EngineEval } from '@/features/engine/engine-client';
import { ANALYSIS_BEST_MOVE_ARROW_COLOR } from './constants';


const SQUARE_PATTERN = /^[a-h][1-8]$/;


export function useAnalysisArrows(evaluation: EngineEval | null): BoardArrow[] {
  const bestMove = evaluation?.lines[0]?.pv[0] ?? null;

  return useMemo(() => {
    
    
    const parsed = bestMove ? parseUci(bestMove) : null;
    if (!parsed || !SQUARE_PATTERN.test(parsed.from) || !SQUARE_PATTERN.test(parsed.to)) return [];
    return [
      { startSquare: parsed.from, endSquare: parsed.to, color: ANALYSIS_BEST_MOVE_ARROW_COLOR },
    ];
  }, [bestMove]);
}
