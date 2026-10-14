import { Link, useLocation } from 'wouter';
import { useMemo, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AreaLoader } from '@/components/ui/loader';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import type { DrillFilter, DrillKind, DrillMode } from '@/api/drills';
import { useAuth } from '@/features/auth/hooks/use-auth';
import type { TaskExit } from '@/features/task-actions/constants';
import { STR } from '@/ui/strings';
import {
  GUESS_DRILL_KIND,
  drillFilterText,
  drillHub,
  drillRunHref,
} from '@/features/drills/constants';
import { DrillGuess } from './drill-guess';
import { CustomGuessRun } from './custom-guess-run';
import { DrillNotice } from './drill-notice';
import { DrillSingle } from './drill-single-runner';
import { DrillStorm } from './drill-storm-runner';
import { useDrillRound } from '@/features/drills/hooks/use-drill-round';
import { CUSTOM_DRILL_KIND } from '@/features/drills/utils/custom-game';
import { drillNextQueryOptions } from '@/features/drills/api/queries';


function DrillRunnerHeader({
  kind,
  filter,
  hub,
  withBack = true,
  onSetup,
}: {
  kind: DrillKind;
  filter: DrillFilter;
  
  hub: { href: string; label: string };
  withBack?: boolean;
  
  onSetup?: () => void;
}) {
  const filterText = drillFilterText(filter);
  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-xl">
        
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {STR.drills.kinds[kind]}
        </h1>
        <p className="mt-1.5 max-w-[68ch] text-sm text-ink-2">{STR.drills.kindHints[kind]}</p>
        
        {filterText ? (
          <p className="mt-1.5 text-[13px] text-ink-2">
            {STR.drills.filterLabel}: <span className="font-medium text-ink">{filterText}</span>
          </p>
        ) : null}
      </div>
      {withBack ? (
        <Link
          href={hub.href}
          className="self-start text-[13px] text-ink-2 transition-colors hover:text-ink"
        >
          {hub.label}
        </Link>
      ) : null}
      
      {onSetup ? (
        <button
          type="button"
          onClick={onSetup}
          className="self-start text-[13px] text-ink-2 transition-colors hover:text-ink"
        >
          {STR.drills.setupTitle}
        </button>
      ) : null}
    </div>
  );
}


function DrillRunnerBody({
  kind,
  mode,
  filter,
  header,
  onSetup,
  paused = false,
}: {
  kind: DrillKind;
  mode: DrillMode;
  filter: DrillFilter;
  
  header: ReactNode;
  
  onSetup?: () => void;
  
  paused?: boolean;
}) {
  const { user } = useAuth();
  const query = useQuery(drillNextQueryOptions(user?.id, kind, mode, filter));
  const [, navigate] = useLocation();
  
  const filterText = drillFilterText(filter);
  
  
  const { round, nextRound } = useDrillRound();
  
  const hub = drillHub(kind);

  
  const exit = useMemo<TaskExit>(
    () => ({
      
      
      label: hub.label,
      onExit: () => navigate(hub.href),
    }),
    [hub.href, hub.label, navigate],
  );

  if (query.isPending) return <AreaLoader />;

  if (query.isError) {
    const empty = query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;
    return (
      <div className="flex flex-col gap-6">
        {header}
        {empty && filterText ? (
          
          
          <DrillNotice
            text={`${STR.drills.emptyFiltered} «${filterText}»`}
            action={{
              href: drillRunHref(kind, mode),
              label: STR.drills.filterWiden,
            }}
          />
        ) : (
          <DrillNotice
            text={empty ? STR.drills.empty : STR.drills.errorLoad}
            onRetry={empty ? undefined : () => void query.refetch()}
          />
        )}
      </div>
    );
  }

  const { items, runId } = query.data;
  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <DrillNotice
          text={filter.q ? `${STR.drills.emptyFiltered} «${filter.q}»` : STR.drills.empty}
          action={
            filter.q ? { href: drillRunHref(kind, mode), label: STR.drills.filterWiden } : undefined
          }
        />
      </div>
    );
  }

  
  const boardHeader = (
    <DrillRunnerHeader kind={kind} filter={filter} hub={hub} withBack={false} onSetup={onSetup} />
  );

  if (kind === GUESS_DRILL_KIND) {
    
    return (
      <DrillGuess
        key={`${items[0].id}:${round}`}
        item={items[0]}
        header={boardHeader}
        exit={exit}
        onNext={() => {
          nextRound();
          void query.refetch();
        }}
      />
    );
  }

  if (mode === 'storm') {
    return (
      <DrillStorm
        key={runId ?? items[0].id}
        kind={kind}
        items={items}
        runId={runId ?? null}
        header={boardHeader}
        exit={exit}
        paused={paused}
      />
    );
  }

  return (
    <DrillSingle
      key={items[0].id}
      item={items[0]}
      header={boardHeader}
      exit={exit}
      onNext={() => void query.refetch()}
    />
  );
}


export function DrillRunner({
  kind,
  mode,
  filter = {},
  pgn = '',
  onSetup,
  paused = false,
}: {
  kind: DrillKind;
  mode: DrillMode;
  
  filter?: DrillFilter;
  
  pgn?: string;
  
  onSetup?: () => void;
  
  paused?: boolean;
}) {
  
  
  if (kind === CUSTOM_DRILL_KIND && pgn) {
    return (
      <CustomGuessRun
        pgn={pgn}
        filter={filter}
        header={
          <DrillRunnerHeader
            kind={kind}
            filter={filter}
            hub={drillHub(kind)}
            withBack={false}
            onSetup={onSetup}
          />
        }
      />
    );
  }
  return (
    <DrillRunnerBody
      kind={kind}
      mode={mode}
      filter={filter}
      header={
        <DrillRunnerHeader kind={kind} filter={filter} hub={drillHub(kind)} onSetup={onSetup} />
      }
      onSetup={onSetup}
      paused={paused}
    />
  );
}
