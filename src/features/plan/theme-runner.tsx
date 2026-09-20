import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import type { Position } from '@/api/session';
import { PositionBoardBody, PositionHeader } from '@/features/session/position-player';
import type { SolvedAttempt } from '@/features/session/position-solver';
import { STR } from '@/ui/strings';
import type { ThemeRunSummary } from './use-theme-run';


export function ThemeRunner({
  topic,
  position,
  index,
  total,
  sending,
  error,
  onAttempt,
  onRetry,
  onExit,
}: {
  topic: string;
  position: Position;
  index: number;
  total: number;
  sending: boolean;
  error: string | null;
  onAttempt: (attempt: SolvedAttempt) => void;
  onRetry: () => void;
  onExit: () => void;
}) {
  return (
    <PositionBoardBody
      key={position.id}
      position={position}
      onAttempt={onAttempt}
      send={{
        status: sending ? 'sending' : error ? 'failed' : 'idle',
        sending: STR.daily.sending,
        error,
        onRetry,
      }}
      
      header={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            
            <h1 className="text-[13px] font-medium text-ink-2">{topic}</h1>
            
            <Button type="button" variant="ghost" size="sm" onClick={onExit}>
              {STR.daily.backToTasks}
            </Button>
          </div>

          <PositionHeader position={position} index={index} total={total} />
        </div>
      }
    />
  );
}


export function ThemeSummary({
  summary,
  onBackToList,
}: {
  summary: ThemeRunSummary;
  onBackToList: () => void;
}) {
  
  const lead =
    summary.solved === summary.total
      ? STR.daily.runLeadAll
      : summary.solved === 0
        ? STR.daily.runLeadNone
        : STR.daily.runLeadSome;

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{STR.daily.runTitle}</CardTitle>
        <CardDescription>{lead}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <Figure value={summary.solved} label={STR.session.summarySolved} size="lg" tone="good" />
          <Figure value={summary.skipped} label={STR.session.summarySkipped} size="lg" />
          <Figure value={summary.total} label={STR.session.summaryPositions} size="lg" />
        </div>
        <Button type="button" size="sm" onClick={onBackToList} className="self-start">
          {STR.daily.backToTasks}
        </Button>
      </CardContent>
    </Card>
  );
}
