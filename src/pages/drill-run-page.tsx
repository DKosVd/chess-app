import { useMemo, useState } from 'react';
import { useLocation, useRoute, useSearch } from 'wouter';
import type { DrillFilter, DrillMode } from '@/api/drills';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import {
  drillRunHref,
  hasDrillSetup,
  parseDrillFilter,
  parseDrillKind,
  parseDrillMode,
  parseDrillPgn,
} from '@/features/drills/constants';
import { DrillNotice } from '@/features/drills/components/drill-notice';
import { DrillRunner } from '@/features/drills/components/drill-runner';
import { DrillSetupDialog } from '@/features/drills/components/drill-setup-dialog';


export function DrillRunPage() {
  const [match, params] = useRoute(ROUTES.drillRun);
  const search = useSearch();
  const [, navigate] = useLocation();
  const kind = match ? parseDrillKind(params?.kind) : null;
  
  const filter = useMemo(() => parseDrillFilter(search), [search]);
  const mode = useMemo(() => (kind ? parseDrillMode(kind, search) : 'single'), [kind, search]);
  
  const pgn = useMemo(() => parseDrillPgn(search), [search]);
  
  
  const [setupOpen, setSetupOpen] = useState(() => hasDrillSetup(search));

  if (!match) return null;
  if (!kind) {
    return (
      <div className="py-4 sm:py-6">
        <DrillNotice text={STR.drills.unknownKind} />
      </div>
    );
  }

  
  const runHref = (nextMode: DrillMode = mode, nextFilter: DrillFilter = filter) =>
    drillRunHref(kind, nextMode, nextFilter, undefined, pgn);

  return (
    <>
      
      <div inert={setupOpen || undefined}>
        <DrillRunner
          kind={kind}
          mode={mode}
          filter={filter}
          pgn={pgn}
          paused={setupOpen}
          onSetup={() => setSetupOpen(true)}
        />
      </div>
      <DrillSetupDialog
        kind={kind}
        open={setupOpen}
        onOpenChange={(open) => {
          setSetupOpen(open);
          
          if (!open) navigate(runHref(), { replace: true });
        }}
        onStart={(href) => {
          setSetupOpen(false);
          navigate(href, { replace: true });
        }}
      />
    </>
  );
}
