import type { Side } from '@/features/board/chess-utils';
import { EnginePanel } from './engine-panel';
import { useAnalysisEngine } from './use-analysis-engine';


export function BoardEnginePanel({ fen, turn }: { fen: string; turn: Side }) {
  const engine = useAnalysisEngine(fen);

  return <EnginePanel engine={engine} fen={fen} turn={turn} />;
}
