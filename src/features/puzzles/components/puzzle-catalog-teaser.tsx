import { Link } from 'wouter';
import { LoadingArea } from '@/components/ui/loader';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import {
  PUZZLES_CATALOG_HREF,
  PUZZLE_FREQUENT_TITLE_ID,
  PUZZLE_SECTION_ICONS,
  PUZZLE_TASK_FORMS,
  puzzleRunHref,
  themeIcon,
  themeLabel,
} from '@/features/puzzles/constants';
import { PuzzleListRow } from './puzzle-list-row';
import { PuzzleSectionHeader } from './puzzle-section-header';
import { categoryRatingOf } from '@/features/puzzles/utils/puzzle-ratings';
import { useFrequentThemes } from '@/features/puzzles/hooks/use-frequent-themes';
import { usePuzzleStats } from '@/features/puzzles/hooks/use-puzzle-stats';




function PuzzleCatalogTeaserHeader() {
  return (
    <PuzzleSectionHeader
      id={PUZZLE_FREQUENT_TITLE_ID}
      icon={PUZZLE_SECTION_ICONS.frequent}
      title={STR.puzzles.frequentTitle}
      lead={STR.puzzles.frequentLead}
    />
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
    <div className="flex flex-col gap-4">
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {themes.map((entry) => {
          const count = entry.count;
          
          const row = categoryRatingOf(tags, 'theme', entry.key);
          return (
            <PuzzleListRow
              key={entry.key}
              href={puzzleRunHref({ kind: 'theme', token: entry.key })}
              label={themeLabel(entry.key)}
              icon={themeIcon(entry.key)}
              metric={`${count} ${pluralForm(count, PUZZLE_TASK_FORMS)}`}
              note={row ? `${STR.puzzles.cardRatingLabel}: ${row.rating}` : undefined}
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
      className="flex flex-col gap-4 border-t border-border pt-6"
    >
      <PuzzleCatalogTeaserHeader />
      <PuzzleCatalogTeaserBody />
    </section>
  );
}
