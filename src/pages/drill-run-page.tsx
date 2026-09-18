import { useMemo } from 'react';
import { useRoute, useSearch } from 'wouter';
import { RouteLoading } from '@/components/route-loading';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { parseDrillFilter, parseDrillKind, parseDrillMode } from '@/features/drills/constants';
import { DrillNotice } from '@/features/drills/drill-notice';
import { DrillRunner } from '@/features/drills/drill-runner';


export function DrillRunPage() {
  const [match, params] = useRoute(ROUTES.drillRun);
  const search = useSearch();
  const kind = match ? parseDrillKind(params?.kind) : null;
  
  const filter = useMemo(() => parseDrillFilter(search), [search]);

  if (!match) return <RouteLoading />;
  if (!kind) {
    return (
      <div className="py-4 sm:py-6">
        <DrillNotice text={STR.drills.unknownKind} />
      </div>
    );
  }

  return <DrillRunner kind={kind} mode={parseDrillMode(kind, search)} filter={filter} />;
}
