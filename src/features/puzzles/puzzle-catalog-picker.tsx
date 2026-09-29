import type { PuzzleCatalogEntry } from '@/api/puzzles';
import type { PuzzleTagRating } from '@/api/profile';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { puzzleRunHref, openingLabel, themeLabel, poolKey, type PuzzlePool } from './constants';
import { categoryRatingOf } from './puzzle-ratings';
import { PuzzleCard } from './puzzle-card';
import { usePuzzleCatalog } from './use-puzzle-catalog';
import { usePuzzleStats } from './use-puzzle-stats';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import { SkeletonStatus, SkeletonTiles } from '@/components/skeletons';


const TASK_FORMS = {
  one: STR.puzzles.tasksOne,
  few: STR.puzzles.tasksFew,
  many: STR.puzzles.tasksMany,
};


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
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] font-medium text-ink-2">{title}</p>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
        {entries.map((entry) => {
          const count = entry.count;
          
          const row = categoryRatingOf(tags, kind, entry.key);
          return (
            <PuzzleCard
              key={poolKey({ kind, token: entry.key })}
              href={puzzleRunHref({ kind, token: entry.key } as PuzzlePool)}
              label={nameOf(entry.key)}
              badge={`${count} ${pluralForm(count, TASK_FORMS)}`}
              rating={row ? String(row.rating) : null}
            />
          );
        })}
      </ul>
    </div>
  );
}


export function PuzzleCatalogPicker() {
  const catalog = usePuzzleCatalog();
  
  const { tags } = usePuzzleStats();

  return (
    <section className="flex flex-col gap-3 border-t border-border pt-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {STR.puzzles.motifsTitle}
        </h3>
        <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.puzzles.motifsLead}</p>
      </div>
      {catalog.error ? (
        <p role="alert" className="text-sm text-miss-text">
          {STR.puzzles.motifsError}
        </p>
      ) : catalog.loading ? (
        <SkeletonStatus>
          <SkeletonTiles count={4} />
        </SkeletonStatus>
      ) : (
        <div className="flex flex-col gap-4">
          
          <div className="flex max-w-md flex-col gap-1.5">
            <Label htmlFor="puzzles-motifs-search">{STR.puzzles.motifsSearchLabel}</Label>
            <Input
              id="puzzles-motifs-search"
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
            <>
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
            </>
          )}
        </div>
      )}
    </section>
  );
}
