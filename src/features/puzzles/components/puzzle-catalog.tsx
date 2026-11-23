import { Link } from 'wouter';
import type { PuzzleCatalogEntry } from '@/api/puzzles';
import type { PuzzleTagRating } from '@/api/profile';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingArea } from '@/components/ui/loader';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { formatRating } from '@/lib/rating-delta';
import { STR } from '@/ui/strings';
import {
  PUZZLES_HUB_HREF,
  PUZZLE_CATALOG_SEARCH_ID,
  PUZZLE_CATALOG_TITLE_ID,
  PUZZLE_GROUP_ICONS,
  PUZZLE_TASK_FORMS,
  openingLabel,
  poolKey,
  puzzleRunHref,
  themeIcon,
  themeLabel,
} from '@/features/puzzles/constants';
import { PuzzleListRow } from './puzzle-list-row';
import { categoryRatingOf } from '@/features/puzzles/utils/puzzle-ratings';
import { usePuzzleCatalog } from '@/features/puzzles/hooks/use-puzzle-catalog';
import { usePuzzleStats } from '@/features/puzzles/hooks/use-puzzle-stats';




function PuzzleCatalogHeader() {
  return (
    <div className="flex flex-col gap-1">
      <h1
        id={PUZZLE_CATALOG_TITLE_ID}
        className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink"
      >
        {STR.puzzles.catalogTitle}
      </h1>
      <p className="max-w-[68ch] text-sm text-ink-2">{STR.puzzles.catalogLead}</p>
      <div className="pt-1">
        
        <Link
          href={PUZZLES_HUB_HREF}
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
        >
          {STR.puzzles.catalogBack}
        </Link>
      </div>
    </div>
  );
}


function CatalogGroup({
  title,
  kind,
  entries,
  tags,
  nameOf,
}: {
  title: string;
  kind: 'theme' | 'opening';
  entries: PuzzleCatalogEntry[];
  
  tags: readonly PuzzleTagRating[] | undefined;
  nameOf: (token: string) => string;
}) {
  if (entries.length === 0) return null;

  const Icon = PUZZLE_GROUP_ICONS[kind];
  return (
    <section className="flex flex-col gap-1">
      <div className="flex items-center gap-2 pb-1">
        <h2 className="flex items-center gap-2 text-[19px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          <Icon aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
          {title}
        </h2>
        
        <span className="figure text-[15px] text-ink-3">{entries.length}</span>
      </div>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {entries.map((entry) => {
          const count = entry.count;
          
          const row = categoryRatingOf(tags, kind, entry.key);
          return (
            <PuzzleListRow
              key={poolKey({ kind, token: entry.key })}
              href={puzzleRunHref({ kind, token: entry.key })}
              label={nameOf(entry.key)}
              
              icon={kind === 'theme' ? themeIcon(entry.key) : Icon}
              metric={`${count} ${pluralForm(count, PUZZLE_TASK_FORMS)}`}
              note={row ? `${STR.puzzles.cardRatingLabel}: ${formatRating(row.rating)}` : undefined}
            />
          );
        })}
      </ul>
    </section>
  );
}


function PuzzleCatalogBody() {
  const catalog = usePuzzleCatalog();
  
  const { tags } = usePuzzleStats();

  if (catalog.error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-miss-text">
          {STR.puzzles.motifsError}
        </p>
        
        <Button variant="secondary" size="sm" onClick={catalog.refetch}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (catalog.loading) return <LoadingArea />;

  return (
    <section aria-labelledby={PUZZLE_CATALOG_TITLE_ID} className="flex flex-col gap-4">
      
      <div className="flex max-w-md flex-col gap-1.5">
        <Label htmlFor={PUZZLE_CATALOG_SEARCH_ID}>{STR.puzzles.motifsSearchLabel}</Label>
        <Input
          id={PUZZLE_CATALOG_SEARCH_ID}
          type="search"
          autoComplete="off"
          placeholder={STR.puzzles.motifsSearchPlaceholder}
          value={catalog.search}
          onChange={(event) => catalog.setSearch(event.target.value)}
        />
      </div>

      {catalog.empty ? (
        <p role="status" className="text-sm text-ink-2">
          {STR.puzzles.motifsEmpty}
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          <CatalogGroup
            title={STR.puzzles.motifsGroup}
            kind="theme"
            entries={catalog.themes}
            tags={tags}
            nameOf={themeLabel}
          />
          <CatalogGroup
            title={STR.puzzles.openingsGroup}
            kind="opening"
            entries={catalog.openings}
            tags={tags}
            nameOf={openingLabel}
          />
        </div>
      )}
    </section>
  );
}


export function PuzzleCatalog() {
  return (
    <div className="flex flex-col gap-5">
      <PuzzleCatalogHeader />
      <PuzzleCatalogBody />
    </div>
  );
}
