import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { RouteLoading } from '@/components/route-loading';
import type { PuzzleAngle } from '@/api/puzzles';
import { useAccess } from '@/features/access/use-access';
import { STR } from '@/ui/strings';
import { PUZZLE_ANGLES } from './constants';
import { PuzzleRun } from './puzzle-run';
import { usePuzzleRun } from './use-puzzle-run';


function PuzzlesHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.puzzles.title}</CardTitle>
      <CardDescription>{STR.puzzles.lead}</CardDescription>
    </CardHeader>
  );
}


function PuzzlePick({
  rating,
  games,
  onStart,
}: {
  rating: number | null;
  games: number;
  onStart: (angle: PuzzleAngle) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <Figure
        value={rating ?? STR.puzzles.ratingUnknown}
        label={STR.puzzles.ratingLabel}
        size="lg"
        tone="accent"
      />
      <p className="-mt-3 text-sm text-ink-2">
        {STR.puzzles.gamesLabel}: <span className="tabular-nums text-ink">{games}</span>
      </p>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-medium text-ink-2">
          {STR.puzzles.angleLabel}
        </legend>
        <div className="flex flex-wrap gap-2">
          {PUZZLE_ANGLES.map((angle, index) => (
            <Button
              key={angle}
              type="button"
              
              variant={index === 0 ? 'default' : 'outline'}
              onClick={() => onStart(angle)}
            >
              {STR.puzzles.angleLabels[angle]}
            </Button>
          ))}
        </div>
      </fieldset>

      <p className="max-w-[68ch] text-sm text-ink-2">{STR.puzzles.pickHint}</p>
    </div>
  );
}


function PuzzleLoadError({
  emptyPool,
  onRetry,
  onPick,
}: {
  emptyPool: boolean;
  onRetry: () => void;
  onPick: () => void;
}) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p role="alert" className="text-sm text-miss">
        {emptyPool ? STR.puzzles.emptyPool : STR.puzzles.loadError}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          {STR.common.retry}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onPick}>
          {STR.puzzles.toPick}
        </Button>
      </div>
    </div>
  );
}


function PuzzlesBody() {
  const access = useAccess();
  const run = usePuzzleRun();

  
  if (!access.canAccess('puzzles')) return null;

  if (run.phase === 'pick') {
    return <PuzzlePick rating={run.rating} games={run.games} onStart={run.start} />;
  }

  if (run.loading) return <RouteLoading />;

  if (run.error || !run.card) {
    return (
      <PuzzleLoadError
        emptyPool={run.emptyPool}
        onRetry={() => void run.reload()}
        onPick={run.pick}
      />
    );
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
      onPick={run.pick}
    />
  );
}


export function PuzzlesBlock() {
  return (
    <Card>
      <PuzzlesHeader />
      <CardContent>
        <PuzzlesBody />
      </CardContent>
    </Card>
  );
}
