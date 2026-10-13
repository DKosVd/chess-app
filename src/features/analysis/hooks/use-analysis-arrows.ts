import { useMemo } from 'react';
import { parseUci } from '@/features/board/utils/chess-utils';
import type { BoardArrow } from '@/features/board/components/interactive-board';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import { analysisLineColor } from '@/features/analysis/constants';


const SQUARE_PATTERN = /^[a-h][1-8]$/;


export function useAnalysisArrows(evaluation: EngineEval | null): BoardArrow[] {
  
  
  const firstMoves = (evaluation?.lines ?? []).map((line) => line.pv[0] ?? '').join(' ');

  return useMemo(() => arrowsFromMoves(firstMoves), [firstMoves]);
}


function arrowsFromMoves(firstMoves: string): BoardArrow[] {
  if (!firstMoves) return [];
  const arrows: BoardArrow[] = [];
  const seen = new Set<string>();
  firstMoves.split(' ').forEach((move, index) => {
    const parsed = move ? parseUci(move) : null;
    if (!parsed || !SQUARE_PATTERN.test(parsed.from) || !SQUARE_PATTERN.test(parsed.to)) return;
    if (seen.has(move)) return;
    seen.add(move);
    arrows.push({
      startSquare: parsed.from,
      endSquare: parsed.to,
      color: analysisLineColor(index + 1),
    });
  });
  return arrows;
}
