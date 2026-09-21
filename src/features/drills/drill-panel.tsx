import { ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { DrillKind } from '@/api/drills';
import { STR } from '@/ui/strings';
import { drillKindHref, IMPLEMENTED_DRILL_KINDS } from './constants';
import { resetDrillSettings } from './drill-settings';
import { useDrillRatings } from './use-drill-ratings';


function DrillKindCard({ kind, rating }: { kind: DrillKind; rating: number | undefined }) {
  return (
    <Card className="h-full overflow-hidden transition-colors hover:border-border-strong hover:bg-surface-2">
      <Link
        href={drillKindHref(kind)}
        onClick={resetDrillSettings}
        aria-label={STR.drills.kinds[kind]}
        className="group flex h-full min-w-0 flex-col gap-3 p-4 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset focus-visible:outline-none"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {STR.drills.kinds[kind]}
          </span>
          <span className="text-[13px] text-ink-3">{STR.drills.kindHints[kind]}</span>
        </span>
        <span className="flex items-center justify-between gap-2">
          {rating === undefined ? (
            <span />
          ) : (
            <span className="figure rounded-full bg-surface-3 px-2 py-0.5 text-[12px] font-medium text-ink-2">
              {rating}
            </span>
          )}
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink-2"
          />
        </span>
      </Link>
    </Card>
  );
}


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
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
      {IMPLEMENTED_DRILL_KINDS.map((kind) => (
        <li key={kind} className="min-w-0">
          <DrillKindCard kind={kind} rating={ratings[kind]} />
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
