import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import {
  DRILL_MODE_QUERY_PARAM,
  GUESS_DRILL_KIND,
  hasDrillSetup,
  masterMovesHref,
  parseDrillFilter,
  parseDrillMode,
  parseDrillPgn,
} from '@/features/drills/constants';
import { DrillRunner } from '@/features/drills/components/drill-runner';
import { DrillSetupDialog } from '@/features/drills/components/drill-setup-dialog';


export function TrainingMasterMovesPage() {
  const search = useSearch();
  const [, navigate] = useLocation();
  
  const filter = useMemo(() => parseDrillFilter(search), [search]);
  
  const mode = useMemo(() => parseDrillMode(GUESS_DRILL_KIND, search), [search]);
  
  const pgn = useMemo(() => parseDrillPgn(search), [search]);
  
  const runInAddress = useMemo(
    () => new URLSearchParams(search).has(DRILL_MODE_QUERY_PARAM),
    [search],
  );
  
  const [setupOpen, setSetupOpen] = useState(() => hasDrillSetup(search) || !runInAddress);
  
  useEffect(() => {
    if (!runInAddress) setSetupOpen(true);
  }, [runInAddress]);

  return (
    <>
      
      <div inert={setupOpen || undefined}>
        <DrillRunner
          kind={GUESS_DRILL_KIND}
          mode={mode}
          filter={filter}
          pgn={pgn}
          paused={setupOpen}
          onSetup={() => setSetupOpen(true)}
        />
      </div>
      <DrillSetupDialog
        kind={GUESS_DRILL_KIND}
        open={setupOpen}
        hrefFor={(nextMode, nextFilter, nextPgn) => masterMovesHref(nextFilter, nextMode, nextPgn)}
        onOpenChange={(open) => {
          setSetupOpen(open);
          
          
          
          if (!open) navigate(masterMovesHref(filter, mode, pgn), { replace: true });
        }}
        onStart={(href) => {
          setSetupOpen(false);
          navigate(href, { replace: true });
        }}
      />
    </>
  );
}
