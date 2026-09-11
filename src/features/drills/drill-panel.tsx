import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/cn';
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
    <ul className="flex flex-col gap-2">
      {IMPLEMENTED_DRILL_KINDS.map((kind) => (
        <li key={kind}>
          <Link
            href={drillKindHref(kind)}
            
            
            onClick={resetDrillSettings}
            className={cn(
              'group flex items-center gap-3 rounded-md border border-border bg-surface-2/60 px-3 py-2 transition-colors',
              'hover:border-border-strong hover:bg-surface-2',
            )}
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-medium text-ink">{STR.drills.kinds[kind]}</span>
              <span className="truncate text-xs text-ink-faint">{STR.drills.kindHints[kind]}</span>
            </span>
            {ratings[kind] !== undefined ? (
              <span className="tabular shrink-0 text-xs text-ink-muted">{ratings[kind]}</span>
            ) : null}
            <span
              aria-hidden
              className="shrink-0 text-sm text-ink-faint transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}


export function DrillPanel() {
  return (
    <Card className="max-w-lg">
      <DrillPanelHeader />
      <CardContent>
        <DrillPanelBody />
      </CardContent>
    </Card>
  );
}
