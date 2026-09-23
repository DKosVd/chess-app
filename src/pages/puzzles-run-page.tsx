import { useRoute } from 'wouter';
import { RouteLoading } from '@/components/route-loading';
import { ROUTES } from '@/routes';
import {
  DEFAULT_PUZZLE_POOL,
  parsePuzzlePool,
  poolKey,
  type PuzzlePool,
} from '@/features/puzzles/constants';
import { PuzzleLoadError, PuzzleRun } from '@/features/puzzles/puzzle-run';
import { usePuzzleRun } from '@/features/puzzles/use-puzzle-run';


function PuzzlesRunBody({ pool }: { pool: PuzzlePool }) {
  const run = usePuzzleRun(pool);

  if (run.loading) return <RouteLoading />;

  
  if (run.error || !run.card) {
    return <PuzzleLoadError emptyPool={run.emptyPool} onRetry={() => void run.reload()} />;
  }

  return (
    <PuzzleRun
      card={run.card}
      outcome={run.outcome}
      hinted={run.hinted}
      sending={run.sending}
      sendError={run.sendError}
      onAttempt={run.submit}
      onNext={run.nextPuzzle}
      onRetry={run.retry}
    />
  );
}


export function PuzzlesRunPage() {
  const [match, params] = useRoute(ROUTES.puzzlesRun);
  if (!match) return <RouteLoading />;

  
  
  const pool = parsePuzzlePool(params?.angle) ?? DEFAULT_PUZZLE_POOL;

  return (
    <div className="flex flex-col gap-6">
      <PuzzlesRunBody key={poolKey(pool)} pool={pool} />
    </div>
  );
}
