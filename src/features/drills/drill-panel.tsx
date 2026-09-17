import { ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { STR } from '@/ui/strings';
import { drillKindHref, IMPLEMENTED_DRILL_KINDS } from './constants';
import { resetDrillSettings } from './drill-settings';
import { useDrillRatings } from './use-drill-ratings';


function DrillPanelHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.drills.title}</CardTitle>
      <CardDescription>{STR.drills.lead}</CardDescription>
    </CardHeader>
  );
}


function DrillPanelBody() {
  const ratings = useDrillRatings();

  return (
    <ul className="flex flex-col gap-0.5">
      {IMPLEMENTED_DRILL_KINDS.map((kind) => (
        <li key={kind}>
          <Link
            href={drillKindHref(kind)}
            
            
            onClick={resetDrillSettings}
            className="group flex items-center gap-3 rounded-md px-2.5 py-2 transition-colors hover:bg-surface-2"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-medium text-ink">{STR.drills.kinds[kind]}</span>
              <span className="truncate text-[13px] text-ink-3">{STR.drills.kindHints[kind]}</span>
            </span>
            {ratings[kind] !== undefined ? (
              <span className="figure shrink-0 rounded-full bg-surface-3 px-2 py-0.5 text-[12px] font-medium text-ink-2">
                {ratings[kind]}
              </span>
            ) : null}
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink-2"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}


export function DrillPanel() {
  return (
    <Card>
      <DrillPanelHeader />
      <CardContent>
        <DrillPanelBody />
      </CardContent>
    </Card>
  );
}
