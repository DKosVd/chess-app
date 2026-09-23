import { ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import type { PuzzleCatalogEntry } from '@/api/puzzles';
import { pluralForm } from '@/lib/plural';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { poolKey, puzzleRunHref, openingLabel, themeLabel, type PuzzlePool } from './constants';
import { usePuzzleCatalog } from './use-puzzle-catalog';


const TASK_FORMS = {
  one: STR.puzzles.tasksOne,
  few: STR.puzzles.tasksFew,
  many: STR.puzzles.tasksMany,
};


function CatalogCard({ pool, name, count }: { pool: PuzzlePool; name: string; count: number }) {
  const tasks = `${count} ${pluralForm(count, TASK_FORMS)}`;
  return (
    <li className="min-w-0">
      <Link
        href={puzzleRunHref(pool)}
        aria-label={`${name}, ${tasks}`}
        className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface-2 transition-colors hover:border-border-strong hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset focus-visible:outline-none"
      >
        <span aria-hidden="true" className="h-14 w-full border-b border-border bg-surface" />
        <span className="flex min-w-0 flex-1 flex-col gap-2 p-3">
          <span className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {name}
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="figure rounded-full bg-surface-3 px-2 py-0.5 text-[12px] font-medium text-ink-2">
              {tasks}
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink-2"
            />
          </span>
        </span>
      </Link>
    </li>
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
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3">
        {entries.map((entry) => (
          <CatalogCard
            key={poolKey({ kind, token: entry.key })}
            pool={{ kind, token: entry.key }}
            name={nameOf(entry.key)}
            count={entry.count}
          />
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
              nameOf={themeLabel}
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
