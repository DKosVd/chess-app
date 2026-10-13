import { useEffect } from 'react';
import type { BoardArrow } from '@/features/board/components/interactive-board';
import type { Side } from '@/features/board/utils/chess-utils';
import { EnginePanel } from './engine-panel';
import { useAnalysisArrows } from '@/features/analysis/hooks/use-analysis-arrows';
import { useAnalysisEngine } from '@/features/analysis/hooks/use-analysis-engine';


const NO_ARROWS: BoardArrow[] = [];


export function BoardEnginePanel({
  fen,
  turn,
  onArrows,
}: {
  fen: string;
  turn: Side;
  
  onArrows?: (arrows: BoardArrow[]) => void;
}) {
  const engine = useAnalysisEngine(fen);
  const arrows = useAnalysisArrows(engine.evaluation);

  
  
  
  useEffect(() => {
    onArrows?.(arrows);
    return () => onArrows?.(NO_ARROWS);
  }, [arrows, onArrows]);

  return <EnginePanel engine={engine} fen={fen} turn={turn} />;
}
