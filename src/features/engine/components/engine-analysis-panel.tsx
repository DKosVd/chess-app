import { Button } from '@/components/ui/button';
import { turnOf } from '@/features/board/utils/chess-utils';
import { describeScore, sanLine } from '@/features/engine/utils/score-label';
import type { EngineAnalysisStatus } from '@/features/engine/hooks/use-engine-analysis';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import { STR } from '@/ui/strings';


export function EngineAnalysisPanel({
  fen,
  status,
  evaluation,
  onNext,
}: {
  fen: string;
  status: EngineAnalysisStatus;
  evaluation: EngineEval | null;
  onNext: () => void;
}) {
  const turn = turnOf(fen);

  return (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-surface-2 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-ink-3">{STR.analysis.title}</p>
        
        {status === 'loading' && <p className="text-xs text-live-text">{STR.analysis.searching}</p>}
      </div>

      {status === 'ready' && evaluation?.score && (
        <>
          <p className="text-sm font-semibold text-live-text">
            {describeScore(evaluation.score, turn)}
          </p>
          {evaluation.pv.length > 0 && (
            <p className="text-xs text-ink-2">
              <span className="text-ink-3">{STR.analysis.bestLine}: </span>
              <span className="font-mono">{sanLine(fen, evaluation.pv)}</span>
            </p>
          )}
          <p className="text-xs text-ink-3">
            {STR.analysis.depthLabel}: {evaluation.depth}
          </p>
        </>
      )}

      {status === 'unsupported' && <p className="text-xs text-ink-2">{STR.analysis.unsupported}</p>}
      {status === 'error' && <p className="text-xs text-miss-text">{STR.analysis.error}</p>}

      <Button variant="outline" size="sm" onClick={onNext} className="mt-1 self-start">
        {STR.analysis.next}
      </Button>
    </div>
  );
}
