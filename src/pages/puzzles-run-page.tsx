import { useRoute } from 'wouter';
import { RouteLoading } from '@/components/route-loading';
import { BoardSkeleton } from '@/features/board/board-skeleton';
import { ROUTES } from '@/routes';
import {
  DEFAULT_PUZZLE_POOL,
  parsePuzzlePool,
  poolKey,
  type PuzzlePool,
} from '@/features/puzzles/constants';
import { puzzleRatingsView } from '@/features/puzzles/puzzle-ratings';
import { PuzzleLoadError, PuzzleRun } from '@/features/puzzles/puzzle-run';
import { usePuzzleRun } from '@/features/puzzles/use-puzzle-run';
import { usePuzzleStats } from '@/features/puzzles/use-puzzle-stats';


function PuzzlesRunBody({ pool }: { pool: PuzzlePool }) {
  const run = usePuzzleRun(pool);
  
  
  const stats = usePuzzleStats();
  const ratings = puzzleRatingsView(
    stats.tags,
    stats.rating,
    run.card?.ratingKind,
    run.card?.ratingTag,
  );

  if (run.loading) return <BoardSkeleton />;

  
  if (run.error || !run.card) {
    return <PuzzleLoadError emptyPool={run.emptyPool} onRetry={() => void run.reload()} />;
  }

  return (
    <PuzzleRun
      card={run.card}
      ratings={ratings}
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
