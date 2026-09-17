import { Link, useSearch } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { PageHeader } from '@/components/ui/page-header';
import { RouteLoading } from '@/components/route-loading';
import { useAccess } from '@/features/access/use-access';

import { PositionPlayer } from '@/features/session/position-player';
import { usePickPanel } from '@/features/session/use-pick-panel';
import { useSessionFlow } from '@/features/session/use-session-flow';
import { DailyTrainer } from '@/features/plan/daily-trainer';
import { DrillPanel } from '@/features/drills/drill-panel';
import { PuzzlesBlock } from '@/features/puzzles/puzzles-block';
import {
  FREE_TRAINING_CATEGORIES,
  SESSION_VOLUMES,
  TRAINING_CATEGORIES,
} from '@/features/session/constants';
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


function pickChipClass(isActive: boolean): string {
  return cn(
    'rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
    isActive
      ? 'border-accent bg-accent text-accent-ink'
      : 'border-border-strong bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink',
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
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-medium text-ink-2">
          {STR.session.categoryLabel}
        </legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => pickCategory(c)}
              className={pickChipClass(category === c)}
            >
              {STR.session.categoryLabels[c]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-medium text-ink-2">
          {STR.session.volumeLabel}
        </legend>
        <div className="flex flex-wrap gap-2">
          {SESSION_VOLUMES.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={volume === v}
              onClick={() => pickVolume(v)}
              className={pickChipClass(volume === v)}
            >
              {v}
            </button>
          ))}
        </div>
      </fieldset>

      <Button
        type="button"
        className="self-start"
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
    <Card>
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
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <Figure value={solved} label={STR.session.summarySolved} size="lg" tone="good" />
          <Figure value={skipped} label={STR.session.summarySkipped} size="lg" />
          <Figure value={total} label={STR.session.summaryPositions} size="lg" />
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
    <PageHeader
      title={isDaily ? STR.session.dailyTitle : STR.training.title}
      actions={
        <Link href={ROUTES.home} className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
          {STR.session.backHome}
        </Link>
      }
    />
  );
}


function TrainingHubBody() {
  const flow = useSessionFlow();
  const access = useAccess();

  
  const categories = access.canAccess('trainingCategories')
    ? TRAINING_CATEGORIES
    : FREE_TRAINING_CATEGORIES;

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
    <div className="flex flex-col gap-6">
      <DrillPanel />
      <PuzzlesBlock />
      <PickPanel
        categories={categories}
        onStart={(category, volume) => void flow.startTraining(category, volume)}
      />
    </div>
  );
}


function DailySessionBody({ themeId }: { themeId: string | null }) {
  if (!themeId) {
    return <p className="max-w-xl text-sm text-ink-2">{STR.daily.missing}</p>;
  }
  return <DailyTrainer themeId={themeId} />;
}


function TrainingRoomBody({ isDaily, themeId }: { isDaily: boolean; themeId: string | null }) {
  if (isDaily) return <DailySessionBody themeId={themeId} />;
  return <TrainingHubBody />;
}


export function TrainingRoomPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const isDaily = params.get('mode') === 'daily';
  const themeId = params.get('themeId');

  return (
    <div className="flex flex-col gap-6">
      <TrainingRoomHeader isDaily={isDaily} />
      <TrainingRoomBody isDaily={isDaily} themeId={themeId} />
    </div>
  );
}
