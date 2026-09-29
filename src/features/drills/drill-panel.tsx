import { ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { DrillKind, DrillKindStats } from '@/api/drills';
import { STR } from '@/ui/strings';
import {
  drillKindHref,
  DRILL_KIND_ICONS,
  EDITORIAL_DRILL_KINDS,
  IMPLEMENTED_DRILL_KINDS,
} from './constants';
import { resetDrillSettings } from './drill-settings';
import { useDrillStats } from './use-drill-stats';


function DrillKindCard({ kind, stats }: { kind: DrillKind; stats: DrillKindStats | undefined }) {
  const Icon = DRILL_KIND_ICONS[kind];
  const editorial = EDITORIAL_DRILL_KINDS.has(kind);

  return (
    <Card className="h-full overflow-hidden transition-colors hover:border-border-strong hover:bg-surface-2">
      <Link
        href={drillKindHref(kind)}
        onClick={resetDrillSettings}
        aria-label={STR.drills.kinds[kind]}
        className="group flex h-full min-w-0 flex-col gap-3 p-4"
      >
        
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-ink-2"
        >
          <Icon className="size-4" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
              {STR.drills.kinds[kind]}
            </span>
            
            {editorial ? <Badge size="md">{STR.drills.editorialBadge}</Badge> : null}
          </span>
          <span className="text-[13px] text-ink-3">{STR.drills.kindHints[kind]}</span>
        </span>
        <span className="flex items-center justify-between gap-2">
          
          {stats && stats.attempted > 0 ? (
            <Badge size="md" className="figure">
              {stats.percentCorrect}%
            </Badge>
          ) : (
            <span className="text-[12px] text-ink-3">{STR.drills.noAttempts}</span>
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
      <CardTitle as="h1">{STR.drills.title}</CardTitle>
      <CardDescription>{STR.drills.lead}</CardDescription>
    </CardHeader>
  );
}


function DrillPanelBody() {
  const stats = useDrillStats();

  return (
    
    
    <ul className="grid max-w-5xl grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
      {IMPLEMENTED_DRILL_KINDS.map((kind) => (
        <li key={kind} className="min-w-0">
          <DrillKindCard kind={kind} stats={stats[kind]} />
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
