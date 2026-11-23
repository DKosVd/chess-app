import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';
import { fill } from '@/lib/fill';
import type { GameReviewRun } from '@/features/game-review/hooks/use-game-review-run';
import { positionsToMoves } from '@/features/game-review/utils/position-count';



const BLOCK = 'flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-[var(--shadow-1)]';


function ProgressBar({ done, total }: { done: number; total: number }) {
  const percent = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  return (
    <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
      <div
        className="h-full rounded-full bg-live-text transition-[width] duration-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function ReviewRunBlock({
  run,
  onAnalyze,
  onRetry,
}: {
  run: GameReviewRun;
  
  onAnalyze: () => void;
  
  onRetry: () => void;
}) {
  if (!run.supported) {
    return (
      <section className={BLOCK}>
        <p className="text-[15px] text-ink-2">{STR.gameReview.runUnsupported}</p>
      </section>
    );
  }

  if (run.status === 'running') {
    return (
      <section className={BLOCK}>
        
        <p role="status" className="figure text-[17px] font-semibold tabular-nums text-live-text">
          {fill(STR.gameReview.runProgress, {
            done: String(positionsToMoves(run.done)),
            total: String(positionsToMoves(run.total)),
            depth: String(run.depth),
          })}
        </p>
        <ProgressBar done={run.done} total={run.total} />
        
        <p className="text-xs text-ink-3">{STR.gameReview.runProgressNote}</p>
        <Button variant="outline" size="sm" className="self-start" onClick={run.stop}>
          {STR.gameReview.runStop}
        </Button>
      </section>
    );
  }

  const failed = run.status === 'failed';

  return (
    <section className={BLOCK}>
      {failed ? (
        <p role="alert" className="text-[15px] text-miss-text">
          {STR.gameReview.runFailed}
        </p>
      ) : null}
      {run.stopped ? (
        <p role="status" className="text-[15px] text-hint-text">
          {fill(STR.gameReview.runStopped, {
            done: String(positionsToMoves(run.done)),
            total: String(positionsToMoves(run.total)),
          })}
        </p>
      ) : null}
      
      {!failed && !run.stopped && run.dropped > 0 ? (
        <p role="status" className="text-[15px] text-hint-text">
          {fill(STR.gameReview.runDropped, {
            count: String(run.dropped),
            seconds: String(Math.round(run.budgetMs / 1000)),
          })}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        
        {failed ? (
          <>
            <Button size="sm" onClick={onRetry}>
              {STR.gameReview.runRetry}
            </Button>
            <Button size="sm" variant="ghost" onClick={onAnalyze}>
              {STR.gameReview.runOtherDepth}
            </Button>
          </>
        ) : (
          <Button size="sm" onClick={onAnalyze}>
            {run.analysis ? STR.gameReview.runAgain : STR.gameReview.runCta}
          </Button>
        )}
      </div>
    </section>
  );
}
