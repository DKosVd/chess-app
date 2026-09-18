import type { CourseVariation } from '@/api/catalog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { turnOf } from '@/features/board/chess-utils';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { TurnHint } from '@/features/board/turn-hint';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import {
  useMoveTrainer,
  type LineMovePreview,
  type TrainerResult,
} from '@/features/catalog/use-move-trainer';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


function MoveTrainerHeader({ variation }: { variation: CourseVariation }) {
  return (
    <div className="flex max-w-xl flex-col gap-1">
      <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{variation.title}</h3>
      {variation.text ? <p className="text-sm text-ink-2">{variation.text}</p> : null}
    </div>
  );
}


function LineMoveChip({ move }: { move: LineMovePreview }) {
  const current = move.state === 'current';
  const played = move.state === 'played';
  return (
    <li
      className={cn(
        'flex items-center gap-2 rounded-md border px-2 py-1 font-mono text-xs transition-colors',
        current
          ? 'border-accent bg-accent/10 font-semibold text-ink'
          : played
            ? 'border-border bg-surface-2 text-ink'
            : 'border-transparent text-ink-3',
      )}
    >
      {move.key ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> : null}
      <span className="min-w-0 flex-1 truncate">{move.san}</span>
      {current ? (
        <span className="shrink-0 text-[11px] font-semibold text-accent">
          {STR.trainer.yourMove}
        </span>
      ) : played && !move.key ? (
        <span className="shrink-0 text-[11px] text-ink-3">{STR.trainer.autoMove}</span>
      ) : null}
    </li>
  );
}


function LinePreviewPanel({ line }: { line: LineMovePreview[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">
        {STR.trainer.movesLabel}
      </p>
      <ol className="flex flex-col gap-1">
        {line.map((move, i) => (
          <LineMoveChip key={i} move={move} />
        ))}
      </ol>
    </div>
  );
}


const NO_MISTAKES: TrainerResult = { perfect: true, mistakes: 0 };


function MoveTrainerBody({
  variation,
  onComplete,
  onExit,
}: {
  variation: CourseVariation;
  onComplete: (result: TrainerResult) => void;
  onExit: () => void;
}) {
  const trainer = useMoveTrainer(variation, onComplete);
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];

  const running = trainer.phase === 'running';
  const result = trainer.result ?? NO_MISTAKES;

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <div className="flex w-full max-w-[560px] flex-col gap-3">
        
        {running ? <TurnHint turn={turnOf(trainer.fen)} /> : null}
        <InteractiveBoard
          fen={trainer.fen}
          orientation={trainer.userColor === 'b' ? 'black' : 'white'}
          squareStyles={trainer.squareStyles}
          lightSquare={theme.light}
          darkSquare={theme.dark}
          showNotation={prefs.showNotation}
          onPieceDrop={trainer.makeDrop}
          onSquareClick={trainer.selectSquare}
          promotion={trainer.promotion}
          onPromotionPick={trainer.pickPromotion}
          onPromotionCancel={trainer.cancelPromotion}
        />
      </div>

      <div className="flex w-full flex-col gap-3 lg:w-80">
        <LinePreviewPanel line={trainer.line} />

        {running ? (
          <>
            {trainer.feedback === 'wrong' && (
              <p role="alert" className="text-sm text-miss">
                {STR.trainer.wrongText}
              </p>
            )}
            <Button variant="outline" size="sm" type="button" onClick={trainer.revealMove}>
              {STR.trainer.showMove}
            </Button>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2 px-3 py-2">
              <p className="text-sm font-medium text-ink">{STR.trainer.doneTitle}</p>
              <p className="text-sm">
                {result.perfect ? (
                  <span className="text-good">{STR.trainer.donePerfect}</span>
                ) : (
                  <span className="text-ink">
                    {STR.trainer.doneMistakes}
                    {result.mistakes > 0 ? `: ${result.mistakes}` : ''}
                  </span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" type="button" onClick={trainer.reset}>
                {STR.trainer.repeat}
              </Button>
              <Button size="sm" type="button" onClick={onExit}>
                {STR.trainer.backToVariations}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


export function MoveTrainer({
  variation,
  onComplete,
  onExit,
}: {
  variation: CourseVariation;
  onComplete: (result: TrainerResult) => void;
  onExit: () => void;
}) {
  return (
    <Card className="w-full">
      <CardContent className="flex flex-col gap-4 pt-6">
        <MoveTrainerHeader variation={variation} />
        <MoveTrainerBody variation={variation} onComplete={onComplete} onExit={onExit} />
      </CardContent>
    </Card>
  );
}
