import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { RouteLoading } from '@/components/route-loading';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import type { DrillFilter, DrillKind, DrillMode } from '@/api/drills';
import { STR } from '@/ui/strings';
import { drillKindHref, GUESS_DRILL_KIND } from './constants';
import { DrillGuess } from './drill-guess';
import { DrillNotice } from './drill-notice';
import { DrillSingle } from './drill-single-runner';
import { DrillStorm } from './drill-storm-runner';
import { useDrillRound } from './use-drill-round';
import { drillNextQueryOptions } from './queries';


function DrillRunnerHeader({ kind }: { kind: DrillKind }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-xl">
        
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {STR.drills.kinds[kind]}
        </h1>
        <p className="mt-1.5 max-w-[68ch] text-sm text-ink-2">{STR.drills.kindHints[kind]}</p>
      </div>
      <Link
        href={drillKindHref(kind)}
        className="self-start text-[13px] text-ink-2 transition-colors hover:text-ink"
      >
        {STR.drills.backToKind}
      </Link>
    </div>
  );
}


function DrillRunnerBody({
  kind,
  mode,
  filter,
}: {
  kind: DrillKind;
  mode: DrillMode;
  filter: DrillFilter;
}) {
  const query = useQuery(drillNextQueryOptions(kind, mode, filter));
  
  
  const { round, nextRound } = useDrillRound();

  if (query.isPending) return <RouteLoading />;

  if (query.isError) {
    const empty = query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;
    return (
      <DrillNotice
        text={empty ? STR.drills.empty : STR.drills.errorLoad}
        onRetry={empty ? undefined : () => void query.refetch()}
      />
    );
  }

  const { items, runId } = query.data;
  if (items.length === 0) return <DrillNotice text={STR.drills.empty} />;

  if (kind === GUESS_DRILL_KIND) {
    
    return (
      <DrillGuess
        key={`${items[0].id}:${round}`}
        item={items[0]}
        onNext={() => {
          nextRound();
          void query.refetch();
        }}
      />
    );
  }

  if (mode === 'storm') {
    return (
      <DrillStorm key={runId ?? items[0].id} kind={kind} items={items} runId={runId ?? null} />
    );
  }

  return <DrillSingle key={items[0].id} item={items[0]} onNext={() => void query.refetch()} />;
}


export function DrillRunner({
  kind,
  mode,
  filter = {},
}: {
  kind: DrillKind;
  mode: DrillMode;
  
  filter?: DrillFilter;
}) {
  return (
    <div className="flex flex-col gap-6">
      <DrillRunnerHeader kind={kind} />
      <DrillRunnerBody kind={kind} mode={mode} filter={filter} />
    </div>
  );
}
