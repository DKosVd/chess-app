import type { PuzzleTagRating } from '@/api/profile';
import { useLocation } from 'wouter';
import { useAccess } from '@/features/access/hooks/use-access';
import { STR } from '@/ui/strings';
import { formatRating } from '@/lib/rating-delta';
import { PUZZLE_HUB_ENTRIES, type PuzzleHubEntry } from '@/features/puzzles/constants';
import { PuzzleCatalogTeaser } from './puzzle-catalog-teaser';
import { PuzzleLeadRow } from './puzzle-lead-row';
import { PuzzleRecommendations } from './puzzle-recommendations';
import { categoryRatingOf } from '@/features/puzzles/utils/puzzle-ratings';
import { usePuzzleMixChoice } from '@/features/puzzles/hooks/use-puzzle-mix-choice';
import { usePuzzleStats } from '@/features/puzzles/hooks/use-puzzle-stats';


function PuzzlesHeader() {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">
        {STR.puzzles.title}
      </h1>
    </header>
  );
}


function PuzzleMetrics({ rating, games }: { rating: number | null; games: number }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className="figure text-[24px] leading-none font-semibold text-ink">
        {rating != null ? formatRating(rating) : STR.puzzles.ratingUnknown}
      </span>
      <span className="text-[15px] text-ink-3">{STR.puzzles.ratingLabel}</span>
      <span aria-hidden="true" className="text-[15px] text-ink-3">
        ·
      </span>
      <span className="text-[15px] text-ink-3">
        {STR.puzzles.gamesLabel}: <span className="tabular-nums text-ink-2">{games}</span>
      </span>
    </p>
  );
}


function PuzzleEntryPicker({ tags }: { tags: readonly PuzzleTagRating[] | undefined }) {
  const [, navigate] = useLocation();
  const mix = usePuzzleMixChoice();

  
  function ratingOf(entry: PuzzleHubEntry): string | null {
    if (entry.angle === 'mix') return null;
    const row = categoryRatingOf(tags, 'theme', entry.angle);
    return row?.rating != null ? formatRating(row.rating) : null;
  }

  return (
    <div className="flex flex-col gap-2">
      <nav aria-label={STR.puzzles.angleLabel}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {PUZZLE_HUB_ENTRIES.map((entry) => {
            const strategy = entry.strategy;
            return (
              <PuzzleLeadRow
                key={entry.id}
                marker={entry.id}
                href={entry.href}
                label={entry.label}
                hint={entry.hint}
                rating={ratingOf(entry)}
                icon={entry.icon}
                
                onClick={
                  strategy
                    ? async (event) => {
                        event.preventDefault();
                        if (await mix.choose(strategy)) navigate(entry.href);
                      }
                    : undefined
                }
              />
            );
          })}
        </ul>
      </nav>
      
      {mix.failed ? (
        <p role="alert" className="text-[15px] text-miss-text">
          {STR.puzzles.mixSwitchFailed}
        </p>
      ) : null}
    </div>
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
        <PuzzleEntryPicker tags={tags} />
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
