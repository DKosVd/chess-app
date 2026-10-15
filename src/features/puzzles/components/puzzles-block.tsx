import type { PuzzleTagRating } from '@/api/profile';
import { useAccess } from '@/features/access/hooks/use-access';
import { STR } from '@/ui/strings';
import { PUZZLE_ANGLES, PUZZLE_ANGLE_ICONS, puzzleRunHref } from '@/features/puzzles/constants';
import { PuzzleCatalogTeaser } from './puzzle-catalog-teaser';
import { PuzzleLeadRow } from './puzzle-lead-row';
import { PuzzleMixStrategySetting } from './puzzle-mix-strategy';
import { PuzzleRecommendations } from './puzzle-recommendations';
import { categoryRatingOf } from '@/features/puzzles/utils/puzzle-ratings';
import { usePuzzleStats } from '@/features/puzzles/hooks/use-puzzle-stats';


function PuzzlesHeader() {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
        {STR.puzzles.title}
      </h1>
    </header>
  );
}


function PuzzleMetrics({ rating, games }: { rating: number | null; games: number }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className="figure text-[22px] leading-none font-semibold text-ink">
        {rating ?? STR.puzzles.ratingUnknown}
      </span>
      <span className="text-[13px] text-ink-3">{STR.puzzles.ratingLabel}</span>
      <span aria-hidden="true" className="text-[13px] text-ink-3">
        ·
      </span>
      <span className="text-[13px] text-ink-3">
        {STR.puzzles.gamesLabel}: <span className="tabular-nums text-ink-2">{games}</span>
      </span>
    </p>
  );
}


function PuzzleAnglePicker({
  rating,
  tags,
}: {
  rating: number | null;
  tags: readonly PuzzleTagRating[] | undefined;
}) {
  return (
    <nav aria-label={STR.puzzles.angleLabel}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {PUZZLE_ANGLES.map((angle) => {
          const row = angle === 'mix' ? null : categoryRatingOf(tags, 'theme', angle);
          const value = angle === 'mix' ? rating : (row?.rating ?? null);
          return (
            <PuzzleLeadRow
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
  );
}


function PuzzlesBody() {
  const access = useAccess();
  const { rating, games, tags } = usePuzzleStats();

  
  if (!access.canAccess('puzzles')) return null;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <PuzzleMetrics rating={rating} games={games} />
        <PuzzleAnglePicker rating={rating} tags={tags} />
        
        <PuzzleMixStrategySetting />
      </div>

      
      <PuzzleRecommendations />
      <PuzzleCatalogTeaser />
    </div>
  );
}


export function PuzzlesBlock() {
  return (
    <div className="flex flex-col gap-10">
      <PuzzlesHeader />
      <PuzzlesBody />
    </div>
  );
}
