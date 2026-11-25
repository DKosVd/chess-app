import { CaretRight } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Card, CARD_HOVER } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import type { DrillKind, DrillKindStats } from '@/api/drills';
import { STR } from '@/ui/strings';
import { drillSetupHref, DRILL_KIND_ICONS, HUB_DRILL_KINDS } from '@/features/drills/constants';
import { resetDrillSettings } from '@/features/drills/utils/drill-settings';
import { useDrillStats } from '@/features/drills/hooks/use-drill-stats';


function DrillKindCard({ kind, stats }: { kind: DrillKind; stats: DrillKindStats | undefined }) {
  const Icon = DRILL_KIND_ICONS[kind];

  return (
    <Card className={`h-full overflow-hidden ${CARD_HOVER}`}>
      <Link
        href={drillSetupHref(kind)}
        onClick={resetDrillSettings}
        aria-label={STR.drills.kinds[kind]}
        className="group flex h-full min-w-0 flex-col gap-3 p-4"
      >
        
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
        >
          <Icon className="size-4" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
              {STR.drills.kinds[kind]}
            </span>
          </span>
          <span className="text-[15px] text-ink-3">{STR.drills.kindHints[kind]}</span>
        </span>
        <span className="flex items-center justify-between gap-2">
          
          {stats && stats.attempted > 0 ? (
            <Badge size="md" className="figure">
              {stats.percentCorrect}%{' '}
              <span className="font-normal">{STR.drills.percentCorrectLabel}</span>
            </Badge>
          ) : (
            <span className="text-[14px] text-ink-3">{STR.drills.noAttempts}</span>
          )}
          <CaretRight
            aria-hidden="true"
            className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink-2"
          />
        </span>
      </Link>
    </Card>
  );
}


function DrillPanelHeader() {
  return <PageHeader title={STR.drills.title} description={STR.drills.hubLead} />;
}


function DrillPanelBody() {
  const stats = useDrillStats();

  return (
    
    
    <ul className="grid max-w-5xl grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
      {HUB_DRILL_KINDS.map((kind) => (
        <li key={kind} className="min-w-0">
          <DrillKindCard kind={kind} stats={stats[kind]} />
        </li>
      ))}
    </ul>
  );
}


export function DrillPanel() {
  return (
    <div className="flex flex-col gap-6">
      <DrillPanelHeader />
      <DrillPanelBody />
    </div>
  );
}
