import { ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { useAccess } from '@/features/access/use-access';
import { STR } from '@/ui/strings';
import { PUZZLE_ANGLES, puzzleRunHref } from './constants';
import { PuzzleCatalogPicker } from './puzzle-catalog-picker';
import { usePuzzleStats } from './use-puzzle-stats';
import type { PuzzleAngle } from '@/api/puzzles';


function PuzzlesHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.puzzles.title}</CardTitle>
      <CardDescription>{STR.puzzles.lead}</CardDescription>
    </CardHeader>
  );
}


function PuzzleAngleCard({ angle }: { angle: PuzzleAngle }) {
  return (
    <Card className="h-full overflow-hidden transition-colors hover:border-border-strong hover:bg-surface-2">
      <Link
        href={puzzleRunHref(angle)}
        aria-label={STR.puzzles.angleLabels[angle]}
        className="group flex h-full min-w-0 flex-col gap-3 p-4 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset focus-visible:outline-none"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {STR.puzzles.angleLabels[angle]}
          </span>
          <span className="text-[13px] text-ink-3">{STR.puzzles.angleHints[angle]}</span>
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 self-end text-ink-3 transition-colors group-hover:text-ink-2"
        />
      </Link>
    </Card>
  );
}


function PuzzlePick({ rating, games }: { rating: number | null; games: number }) {
  return (
    <div className="flex flex-col gap-5">
      <Card className="max-w-lg">
        <CardContent className="flex flex-col gap-1 pt-5">
          <Figure
            value={rating ?? STR.puzzles.ratingUnknown}
            label={STR.puzzles.ratingLabel}
            size="lg"
            tone="accent"
          />
          <p className="text-sm text-ink-2">
            {STR.puzzles.gamesLabel}: <span className="tabular-nums text-ink">{games}</span>
          </p>
        </CardContent>
      </Card>

      <nav aria-label={STR.puzzles.angleLabel} className="flex flex-col gap-2">
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
          {PUZZLE_ANGLES.map((angle) => (
            <li key={angle} className="min-w-0">
              <PuzzleAngleCard angle={angle} />
            </li>
          ))}
        </ul>
      </nav>

      <p className="max-w-[68ch] text-sm text-ink-2">{STR.puzzles.pickHint}</p>

      
      <PuzzleCatalogPicker />
    </div>
  );
}


function PuzzlesBody() {
  const access = useAccess();
  const { rating, games } = usePuzzleStats();

  
  if (!access.canAccess('puzzles')) return null;

  return <PuzzlePick rating={rating} games={games} />;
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
