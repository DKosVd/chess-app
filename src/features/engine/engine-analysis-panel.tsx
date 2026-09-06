import { Button } from '@/components/ui/button';
import { play, turnOf } from '@/features/board/chess-utils';
import type { EngineAnalysisStatus } from '@/features/engine/use-engine-analysis';
import type { EngineEval, EngineScore } from '@/features/engine/engine-client';
import { STR } from '@/ui/strings';


function sanLine(fen: string, uciMoves: string[]): string {
  const san: string[] = [];
  let current = fen;
  for (const uci of uciMoves) {
    const played = play(current, uci);
    if (!played) break;
    san.push(played.san);
    current = played.fen;
    if (san.length >= 5) break;
  }
  return san.join(' ');
}


function describeScore(score: EngineScore, turn: 'w' | 'b'): string {
  if (score.kind === 'mate') {
    const whiteMates = score.value > 0 ? turn === 'w' : turn === 'b';
    const side = whiteMates ? STR.analysis.whiteAdvantage : STR.analysis.blackAdvantage;
    return `${STR.analysis.mateIn} ${Math.abs(score.value)} · ${side}`;
  }
  const whitePov = turn === 'w' ? score.value : -score.value;
  if (whitePov === 0) return STR.analysis.equal;
  const pawns = (Math.abs(whitePov) / 100).toFixed(1);
  const side = whitePov > 0 ? STR.analysis.whiteAdvantage : STR.analysis.blackAdvantage;
  return `${whitePov > 0 ? '+' : '−'}${pawns} · ${side}`;
}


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
    <div className="flex flex-col gap-2 rounded-md border border-border-strong bg-surface-2/40 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
          {STR.analysis.title}
        </p>
        {status === 'loading' && (
          <p className="text-xs text-ink-muted">{STR.analysis.searching}</p>
        )}
      </div>

      {status === 'ready' && evaluation?.score && (
        <>
          <p className="text-sm font-semibold text-ink">
            {describeScore(evaluation.score, turn)}
          </p>
          {evaluation.pv.length > 0 && (
            <p className="text-xs text-ink-muted">
              <span className="text-ink-faint">{STR.analysis.bestLine}: </span>
              <span className="font-mono">{sanLine(fen, evaluation.pv)}</span>
            </p>
          )}
          <p className="text-xs text-ink-faint">
            {STR.analysis.depthLabel}: {evaluation.depth}
          </p>
        </>
      )}

      {status === 'unsupported' && (
        <p className="text-xs text-ink-muted">{STR.analysis.unsupported}</p>
      )}
      {status === 'error' && (
        <p className="text-xs text-danger">{STR.analysis.error}</p>
      )}

      <Button variant="outline" size="sm" onClick={onNext} className="mt-1 self-start">
        {STR.analysis.next}
      </Button>
    </div>
  );
}
