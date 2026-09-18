import { useRoute } from 'wouter';
import { RouteLoading } from '@/components/route-loading';
import type { PuzzleAngle } from '@/api/puzzles';
import { ROUTES } from '@/routes';
import { PUZZLE_ANGLES, parsePuzzleAngle } from '@/features/puzzles/constants';
import { PuzzleLoadError, PuzzleRun } from '@/features/puzzles/puzzle-run';
import { usePuzzleRun } from '@/features/puzzles/use-puzzle-run';


function PuzzlesRunBody({ angle }: { angle: PuzzleAngle }) {
  const run = usePuzzleRun(angle);

  if (run.loading) return <RouteLoading />;

  
  if (run.error || !run.card) {
    return <PuzzleLoadError emptyPool={run.emptyPool} onRetry={() => void run.reload()} />;
  }

  return (
    <PuzzleRun
      card={run.card}
      outcome={run.outcome}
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

  
  
  const angle = parsePuzzleAngle(params?.angle) ?? PUZZLE_ANGLES[0];

  return (
    <div className="flex max-w-3xl flex-col gap-6 py-4 sm:py-6">
      <PuzzlesRunBody key={angle} angle={angle} />
    </div>
  );
}
