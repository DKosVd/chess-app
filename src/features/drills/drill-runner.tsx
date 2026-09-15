import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { RouteLoading } from '@/components/route-loading';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import type { DrillKind, DrillMode } from '@/api/drills';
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
        <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
          {STR.drills.kicker}
        </p>
        
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          {STR.drills.kinds[kind]}
        </h2>
        <p className="mt-2 text-sm text-ink-muted">{STR.drills.kindHints[kind]}</p>
      </div>
      <Link
        href={drillKindHref(kind)}
        className="self-start text-xs text-ink-faint transition-colors hover:text-ink"
      >
        {STR.drills.backToKind}
      </Link>
    </div>
  );
}


function DrillRunnerBody({ kind, mode }: { kind: DrillKind; mode: DrillMode }) {
  const query = useQuery(drillNextQueryOptions(kind, mode));
  
  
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


export function DrillRunner({ kind, mode }: { kind: DrillKind; mode: DrillMode }) {
  return (
    <div className="flex flex-col gap-6">
      <DrillRunnerHeader kind={kind} />
      <DrillRunnerBody kind={kind} mode={mode} />
    </div>
  );
}
