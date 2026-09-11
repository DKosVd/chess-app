import { Link, useSearch } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import { useTier } from '@/features/profile/use-profile';
import { PositionPlayer } from '@/features/session/position-player';
import { usePickPanel } from '@/features/session/use-pick-panel';
import { useSessionFlow } from '@/features/session/use-session-flow';
import { DailyTrainer } from '@/features/plan/daily-trainer';
import { DrillPanel } from '@/features/drills/drill-panel';
import { DrillRunner } from '@/features/drills/drill-runner';
import { parseDrillParams } from '@/features/drills/constants';
import {
  FREE_TRAINING_CATEGORIES,
  SESSION_VOLUMES,
  TRAINING_CATEGORIES,
} from '@/features/session/constants';
import type { DrillKind, DrillMode } from '@/api/drills';
import type { TrainingCategory } from '@/api/session';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function PickHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.session.pickTitle}</CardTitle>
      <CardDescription>{STR.session.pickHint}</CardDescription>
    </CardHeader>
  );
}


function PickBody({
  categories,
  onStart,
}: {
  categories: TrainingCategory[];
  onStart: (category: TrainingCategory, volume: number) => void;
}) {
  const { category, volume, pickCategory, pickVolume } = usePickPanel();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2.5">
        <p className="text-sm font-medium text-ink">{STR.training.title}</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => pickCategory(c)}
              className={cn(
                'rounded-md border px-3 py-2 text-sm transition-colors',
                category === c
                  ? 'border-primary bg-primary text-ink-on-primary'
                  : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
              )}
            >
              {STR.session.categoryLabels[c]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <p className="text-sm font-medium text-ink">{STR.session.volumeLabel}</p>
        <div className="flex flex-wrap gap-2">
          {SESSION_VOLUMES.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={volume === v}
              onClick={() => pickVolume(v)}
              className={cn(
                'rounded-md border px-3 py-2 text-sm transition-colors',
                volume === v
                  ? 'border-primary bg-primary text-ink-on-primary'
                  : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <Button
        type="button"
        disabled={!category}
        onClick={() => category && onStart(category, volume)}
      >
        {STR.session.start}
      </Button>
    </div>
  );
}


function PickPanel({
  categories,
  onStart,
}: {
  categories: TrainingCategory[];
  onStart: (category: TrainingCategory, volume: number) => void;
}) {
  return (
    <Card className="max-w-lg">
      <PickHeader />
      <CardContent>
        <PickBody categories={categories} onStart={onStart} />
      </CardContent>
    </Card>
  );
}


function SummaryPanel({
  solved,
  total,
  skipped,
}: {
  solved: number;
  total: number;
  skipped: number;
}) {
  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{STR.session.summaryTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-3">
          <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
            <p className="tabular text-2xl font-semibold text-ink">{solved}</p>
            <p className="text-xs text-ink-faint">{STR.session.summarySolved}</p>
          </div>
          <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
            <p className="tabular text-2xl font-semibold text-ink">{skipped}</p>
            <p className="text-xs text-ink-faint">{STR.session.summarySkipped}</p>
          </div>
          <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
            <p className="tabular text-2xl font-semibold text-ink">{total}</p>
            <p className="text-xs text-ink-faint">{STR.session.summaryPositions}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href={ROUTES.home} className={cn(buttonVariants({ size: 'sm' }))}>
            {STR.session.backHome}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}


function TrainingRoomHeader({ isDaily }: { isDaily: boolean }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-xl">
        <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
          {STR.training.title}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          {isDaily ? STR.session.dailyTitle : STR.training.title}
        </h1>
      </div>
      <Link
        href={ROUTES.home}
        className="shrink-0 text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
      >
        {STR.session.backHome}
      </Link>
    </div>
  );
}


function TrainingHubBody() {
  const flow = useSessionFlow();
  const tier = useTier();

  const categories = tier === 'FREE' ? FREE_TRAINING_CATEGORIES : TRAINING_CATEGORIES;

  if (flow.phase === 'starting') return <RouteLoading />;

  if (flow.phase === 'running' && flow.session) {
    return (
      <PositionPlayer
        key={`${flow.session.id}-${flow.index}`}
        positionId={flow.session.positionIds[flow.index]}
        index={flow.index}
        total={flow.total}
        onAttempt={(attempt) => flow.onAttempt(attempt)}
      />
    );
  }

  if (flow.phase === 'summary' && flow.summary) {
    return (
      <SummaryPanel
        solved={flow.summary.solved}
        total={flow.summary.total}
        skipped={flow.summary.skipped}
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <PickPanel
        categories={categories}
        onStart={(category, volume) => void flow.startTraining(category, volume)}
      />
      <DrillPanel />
    </div>
  );
}


function DailySessionBody({ themeId }: { themeId: string | null }) {
  if (!themeId) {
    return <p className="max-w-xl text-sm text-ink-muted">{STR.daily.missing}</p>;
  }
  return <DailyTrainer themeId={themeId} />;
}


function TrainingRoomBody({
  isDaily,
  themeId,
  drill,
}: {
  isDaily: boolean;
  themeId: string | null;
  drill: { kind: DrillKind; mode: DrillMode } | null;
}) {
  if (isDaily) return <DailySessionBody themeId={themeId} />;
  if (drill) return <DrillRunner kind={drill.kind} mode={drill.mode} />;
  return <TrainingHubBody />;
}


export function TrainingRoomPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const isDaily = params.get('mode') === 'daily';
  const themeId = params.get('themeId');
  const drill = parseDrillParams(search);

  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <TrainingRoomHeader isDaily={isDaily} />
      <TrainingRoomBody isDaily={isDaily} themeId={themeId} drill={drill} />
    </div>
  );
}
