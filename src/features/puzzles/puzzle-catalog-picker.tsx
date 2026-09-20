import { Link } from 'wouter';
import type { PuzzleCatalogEntry } from '@/api/puzzles';
import { buttonVariants } from '@/components/ui/button';
import { pluralForm } from '@/lib/plural';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { poolKey, puzzleRunHref, type PuzzlePool } from './constants';
import { motifLabel, openingLabel } from './motif-names';
import { usePuzzleCatalog } from './use-puzzle-catalog';


const TASK_FORMS = {
  one: STR.puzzles.tasksOne,
  few: STR.puzzles.tasksFew,
  many: STR.puzzles.tasksMany,
};


function CatalogChip({ pool, name, count }: { pool: PuzzlePool; name: string; count: number }) {
  const tasks = `${count} ${pluralForm(count, TASK_FORMS)}`;
  return (
    <Link
      href={puzzleRunHref(pool)}
      aria-label={`${name}, ${tasks}`}
      className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1.5')}
    >
      {name}
      <span aria-hidden="true" className="text-[12px] tabular-nums text-ink-2">
        {count}
      </span>
    </Link>
  );
}


function CatalogGroup({
  title,
  kind,
  entries,
  nameOf,
}: {
  title: string;
  kind: 'theme' | 'opening';
  entries: PuzzleCatalogEntry[];
  nameOf: (token: string) => string;
}) {
  if (entries.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] font-medium text-ink-2">{title}</p>
      <ul className="flex flex-wrap gap-2">
        {entries.map((entry) => (
          <li key={poolKey({ kind, token: entry.key })}>
            <CatalogChip
              pool={{ kind, token: entry.key }}
              name={nameOf(entry.key)}
              count={entry.count}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}


export function PuzzleCatalogPicker() {
  const catalog = usePuzzleCatalog();

  return (
    <details className="group">
      <summary className="cursor-pointer text-sm font-medium text-ink-2 underline-offset-4 select-none hover:text-ink hover:underline">
        {STR.puzzles.motifsOpen}
      </summary>

      <div className="mt-3 flex flex-col gap-4">
        <input
          type="search"
          value={catalog.search}
          aria-label={STR.puzzles.motifsSearchLabel}
          placeholder={STR.puzzles.motifsSearchPlaceholder}
          onChange={(event) => catalog.setSearch(event.target.value)}
          className={cn(
            'h-9 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-ink',
            'placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
          )}
        />

        {catalog.error ? (
          <p role="alert" className="text-sm text-miss">
            {STR.puzzles.motifsError}
          </p>
        ) : catalog.loading ? (
          <p role="status" className="text-sm text-ink-2">
            {STR.common.loading}
          </p>
        ) : catalog.empty ? (
          <p className="text-sm text-ink-2">{STR.puzzles.motifsEmpty}</p>
        ) : (
          <>
            <CatalogGroup
              title={STR.puzzles.motifsGroup}
              kind="theme"
              entries={catalog.themes}
              nameOf={motifLabel}
            />
            <CatalogGroup
              title={STR.puzzles.openingsGroup}
              kind="opening"
              entries={catalog.openings}
              nameOf={openingLabel}
            />
          </>
        )}
      </div>
    </details>
  );
}
