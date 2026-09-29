import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import type { PuzzleTagRating } from '@/api/profile';
import { useAccess } from '@/features/access/use-access';
import { STR } from '@/ui/strings';
import { PUZZLE_ANGLES, PUZZLE_ANGLE_ICONS, puzzleRunHref } from './constants';
import { PuzzleCard } from './puzzle-card';
import { PuzzleCatalogPicker } from './puzzle-catalog-picker';
import { categoryRatingOf } from './puzzle-ratings';
import { usePuzzleStats } from './use-puzzle-stats';


function PuzzlesHeader() {
  return (
    <CardHeader>
      <CardTitle as="h1">{STR.puzzles.title}</CardTitle>
      <CardDescription>{STR.puzzles.lead}</CardDescription>
    </CardHeader>
  );
}


function PuzzlePick({
  rating,
  games,
  tags,
}: {
  rating: number | null;
  games: number;
  tags: readonly PuzzleTagRating[] | undefined;
}) {
  return (
    <div className="flex flex-col gap-5">
      <Card className="max-w-lg">
        <CardContent className="flex flex-col gap-1 pt-5">
          
          <Figure
            value={rating ?? STR.puzzles.ratingUnknown}
            label={STR.puzzles.ratingLabel}
            size="lg"
          />
          <p className="text-sm text-ink-2">
            {STR.puzzles.gamesLabel}: <span className="tabular-nums text-ink">{games}</span>
          </p>
        </CardContent>
      </Card>

      <nav aria-label={STR.puzzles.angleLabel} className="flex flex-col gap-2">
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
          {PUZZLE_ANGLES.map((angle) => {
            const row = angle === 'mix' ? null : categoryRatingOf(tags, 'theme', angle);
            const value = angle === 'mix' ? rating : (row?.rating ?? null);
            return (
              <PuzzleCard
                key={angle}
                href={puzzleRunHref(angle)}
                label={STR.puzzles.angleLabels[angle]}
                hint={STR.puzzles.angleHints[angle]}
                rating={value != null ? String(value) : null}
                icon={PUZZLE_ANGLE_ICONS[angle]}
              />
            );
          })}
        </ul>
      </nav>

      <p className="max-w-[68ch] text-sm text-ink-2">{STR.puzzles.pickHint}</p>

      
      <PuzzleCatalogPicker />
    </div>
  );
}


function PuzzlesBody() {
  const access = useAccess();
  const { rating, games, tags } = usePuzzleStats();

  
  if (!access.canAccess('puzzles')) return null;

  return <PuzzlePick rating={rating} games={games} tags={tags} />;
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
