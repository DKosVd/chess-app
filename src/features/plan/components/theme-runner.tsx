import { Button } from '@/components/ui/button';
import { BoardEnginePanel } from '@/features/analysis/components/board-engine';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import type { Position } from '@/api/session';
import type { RatingChange } from '@/api/daily-plan';
import { PositionBoardBody, PositionHeader } from '@/features/session/components/position-player';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';
import { STR } from '@/ui/strings';
import type { ThemeRunSummary } from '@/features/plan/hooks/use-theme-run';
import { leadOf } from '@/features/plan/utils/run-summary';
import { RatingChangeLine } from '@/features/plan/components/rating-change-line';


export function ThemeRunner({
  topic,
  position,
  index,
  total,
  sending,
  error,
  change,
  xpGained,
  onAttempt,
  onRevealSolved,
  onRetry,
  onExit,
  onAdvance,
}: {
  topic: string;
  position: Position;
  index: number;
  total: number;
  sending: boolean;
  error: string | null;
  
  change: RatingChange | null;
  
  xpGained: number | null;
  onAttempt: (attempt: SolvedAttempt) => void;
  
  onRevealSolved: (attempt: SolvedAttempt) => void;
  onRetry: () => void;
  onExit: () => void;
  
  onAdvance: () => void;
}) {
  return (
    <PositionBoardBody
      key={position.id}
      position={position}
      onAttempt={onAttempt}
      
      submitOnSolve="immediate"
      
      freeHints={1}
      onRevealSolved={onRevealSolved}
      
      revealSkip={false}
      onNext={onAdvance}
      nextReward={xpGained}
      
      enginePanel={({ fen, turn, onArrows }) => (
        <BoardEnginePanel fen={fen} turn={turn} onArrows={onArrows} />
      )}
      
      moves="nav"
      wholeLineWhenSolved
      
      warnAlternatives
      
      exit={{
        label: STR.daily.backToPlan,
        onExit,
      }}
      send={{
        status: sending ? 'sending' : error ? 'failed' : 'idle',
        sending: STR.daily.sending,
        error,
        onRetry,
      }}
      
      afterVerdict={change ? <RatingChangeLine change={change} /> : null}
      
      header={
        <div className="flex flex-col gap-3">
          
          <h1 className="text-[15px] font-medium text-ink-2">{topic}</h1>

          <PositionHeader position={position} index={index} total={total} />
        </div>
      }
    />
  );
}


export function ThemeRunFigures({ summary }: { summary: ThemeRunSummary }) {
  return (
    <div className="flex flex-wrap gap-x-8 gap-y-4">
      <Figure value={summary.solved} label={STR.session.summarySolved} size="lg" tone="good" />
      <Figure value={summary.unresolved} label={STR.session.summaryUnresolved} size="lg" />
      <Figure value={summary.total} label={STR.session.summaryPositions} size="lg" />
    </div>
  );
}


export function ThemeSummary({
  summary,
  onBackToList,
}: {
  summary: ThemeRunSummary;
  onBackToList: () => void;
}) {
  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{STR.daily.runTitle}</CardTitle>
        <CardDescription>{leadOf(summary)}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <ThemeRunFigures summary={summary} />
        <Button type="button" size="sm" onClick={onBackToList} className="self-start">
          {STR.daily.backToPlan}
        </Button>
      </CardContent>
    </Card>
  );
}
