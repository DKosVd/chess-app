import type { PuzzleCatalogEntry } from '@/api/puzzles';
import { puzzleRunHref, openingLabel, themeLabel, poolKey, type PuzzlePool } from './constants';
import { PuzzleCard } from './puzzle-card';
import { usePuzzleCatalog } from './use-puzzle-catalog';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';


const TASK_FORMS = {
  one: STR.puzzles.tasksOne,
  few: STR.puzzles.tasksFew,
  many: STR.puzzles.tasksMany,
};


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
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
        {entries.map((entry) => {
          const count = entry.count;
          
          
          const rating =
            entry.rating != null && (entry.games ?? 0) > 0 ? String(entry.rating) : null;
          return (
            <PuzzleCard
              key={poolKey({ kind, token: entry.key })}
              href={puzzleRunHref({ kind, token: entry.key } as PuzzlePool)}
              label={nameOf(entry.key)}
              badge={`${count} ${pluralForm(count, TASK_FORMS)}`}
              rating={rating}
            />
          );
        })}
      </ul>
    </div>
  );
}


export function PuzzleCatalogPicker() {
  const catalog = usePuzzleCatalog();

  return (
    <section className="flex flex-col gap-3 border-t border-border pt-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {STR.puzzles.motifsTitle}
        </h3>
        <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.puzzles.motifsLead}</p>
      </div>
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
        <div className="flex flex-col gap-4">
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
        </div>
      )}
    </section>
  );
}
