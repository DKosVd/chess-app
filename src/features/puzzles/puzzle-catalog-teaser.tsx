import { Link } from 'wouter';
import { LoadingArea } from '@/components/ui/loader';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import {
  PUZZLES_CATALOG_HREF,
  PUZZLE_CARD_GRID,
  PUZZLE_FREQUENT_TITLE_ID,
  PUZZLE_GROUP_ICONS,
  PUZZLE_TASK_FORMS,
  puzzleRunHref,
  themeLabel,
} from './constants';
import { PuzzleCard } from './puzzle-card';
import { categoryRatingOf } from './puzzle-ratings';
import { useFrequentThemes } from './use-frequent-themes';
import { usePuzzleStats } from './use-puzzle-stats';




function PuzzleCatalogTeaserHeader() {
  return (
    <div className="flex flex-col gap-1">
      <h2
        id={PUZZLE_FREQUENT_TITLE_ID}
        className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink"
      >
        {STR.puzzles.frequentTitle}
      </h2>
      <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.puzzles.frequentLead}</p>
    </div>
  );
}


function PuzzleCatalogTeaserBody() {
  const { themes, loading, error, empty, refetch, size } = useFrequentThemes();
  
  const { tags } = usePuzzleStats();

  if (empty) return null;

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-miss-text">
          {STR.puzzles.motifsError}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={refetch}>
            {STR.common.retry}
          </Button>
          
          <Link
            href={PUZZLES_CATALOG_HREF}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
          >
            {STR.puzzles.catalogAllLink}
          </Link>
        </div>
      </div>
    );
  }

  if (loading) return <LoadingArea />;

  return (
    <div className="flex flex-col gap-3">
      <ul className={PUZZLE_CARD_GRID}>
        {themes.map((entry) => {
          const count = entry.count;
          
          const row = categoryRatingOf(tags, 'theme', entry.key);
          return (
            <PuzzleCard
              key={entry.key}
              href={puzzleRunHref({ kind: 'theme', token: entry.key })}
              label={themeLabel(entry.key)}
              badge={`${count} ${pluralForm(count, PUZZLE_TASK_FORMS)}`}
              rating={row ? String(row.rating) : null}
              icon={PUZZLE_GROUP_ICONS.theme}
            />
          );
        })}
      </ul>

      
      <div>
        <Link href={PUZZLES_CATALOG_HREF} className={cn(buttonVariants({ variant: 'outline' }))}>
          {STR.puzzles.catalogAllLink} ({size})
        </Link>
      </div>
    </div>
  );
}


export function PuzzleCatalogTeaser() {
  return (
    <section
      aria-labelledby={PUZZLE_FREQUENT_TITLE_ID}
      className="flex flex-col gap-3 border-t border-border pt-4"
    >
      <PuzzleCatalogTeaserHeader />
      <PuzzleCatalogTeaserBody />
    </section>
  );
}
