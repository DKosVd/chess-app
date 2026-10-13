import { useMemo } from 'react';
import type { EngineLine } from '@/features/engine/utils/engine-client';
import { formatLineScore, sanLine } from '@/features/engine/utils/score-label';
import { analysisLineColor } from '@/features/analysis/constants';


export interface EngineLineRow {
  
  multipv: number;
  
  uci: string | null;
  
  score: string;
  
  san: string;
  
  color: string;
}


export function useEngineLines(fen: string, turn: 'w' | 'b', lines: EngineLine[]): EngineLineRow[] {
  return useMemo(
    () =>
      lines.map((line) => ({
        multipv: line.multipv,
        uci: line.pv[0] ?? null,
        score: formatLineScore(line.score, turn),
        san: sanLine(fen, line.pv, 8),
        color: analysisLineColor(line.multipv),
      })),
    [fen, turn, lines],
  );
}
