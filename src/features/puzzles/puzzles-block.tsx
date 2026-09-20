import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { useAccess } from '@/features/access/use-access';
import { STR } from '@/ui/strings';
import { PUZZLE_ANGLES, puzzleRunHref } from './constants';
import { PuzzleCatalogPicker } from './puzzle-catalog-picker';
import { usePuzzleStats } from './use-puzzle-stats';


function PuzzlesHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.puzzles.title}</CardTitle>
      <CardDescription>{STR.puzzles.lead}</CardDescription>
    </CardHeader>
  );
}


function PuzzlePick({ rating, games }: { rating: number | null; games: number }) {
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

      <nav aria-label={STR.puzzles.angleLabel} className="flex flex-col gap-2">
        <p className="text-[13px] font-medium text-ink-2">{STR.puzzles.angleLabel}</p>
        <div className="flex flex-wrap gap-2">
          {PUZZLE_ANGLES.map((angle, index) => (
            <Link
              key={angle}
              href={puzzleRunHref(angle)}
              
              className={buttonVariants({ variant: index === 0 ? 'default' : 'outline' })}
            >
              {STR.puzzles.startLabels[angle]}
            </Link>
          ))}
        </div>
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
