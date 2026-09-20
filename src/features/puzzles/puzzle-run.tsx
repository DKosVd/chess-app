import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import type { PuzzleCompleteResponse, PuzzleNextResponse } from '@/api/puzzles';
import { PositionBoardBody } from '@/features/session/position-player';
import type { SolvedAttempt } from '@/features/session/position-solver';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { VERDICT_TONE_CLASS } from '@/ui/tone';
import { PUZZLES_HUB_HREF, formatRatingDelta } from './constants';


function PuzzleRunHeader({ card }: { card: PuzzleNextResponse }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div>
        <p className="text-[13px] font-medium text-ink-2">{STR.puzzles.cardKicker}</p>
        
        <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {card.position.questionTitle}
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <p className="text-sm text-ink-2">
          {STR.puzzles.angleLabels[card.angle]}
          <span aria-hidden="true"> · </span>
          {STR.puzzles.puzzleRatingLabel}{' '}
          <span className="font-medium tabular-nums text-ink">{card.puzzleRating}</span>
        </p>
        
        <Link
          href={PUZZLES_HUB_HREF}
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
        >
          {STR.puzzles.toPick}
        </Link>
      </div>
    </div>
  );
}


function PuzzleOutcome({
  outcome,
  onNext,
}: {
  outcome: PuzzleCompleteResponse;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p
        role="status"
        className={cn(
          'rounded-md border px-3 py-2 text-sm font-medium',
          outcome.win ? VERDICT_TONE_CLASS.success : VERDICT_TONE_CLASS.danger,
        )}
      >
        {outcome.win ? STR.puzzles.winText : STR.puzzles.lossText}
      </p>
      <p className="text-sm text-ink-2">
        {STR.puzzles.ratingLabel}:{' '}
        <span className="font-medium tabular-nums text-ink">{outcome.puzzleRating}</span>{' '}
        <span
          className={cn('tabular-nums', outcome.win ? 'text-good' : 'text-miss')}
          title={STR.puzzles.deltaLabel}
        >
          {formatRatingDelta(outcome.ratingDelta)}
        </span>
      </p>
      <div>
        <Button type="button" onClick={onNext}>
          {STR.puzzles.next}
        </Button>
      </div>
    </div>
  );
}


export function PuzzleLoadError({
  emptyPool,
  onRetry,
}: {
  emptyPool: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p role="alert" className="text-sm text-miss">
        {emptyPool ? STR.puzzles.emptyPool : STR.puzzles.loadError}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          {STR.common.retry}
        </Button>
        <Link
          href={PUZZLES_HUB_HREF}
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
        >
          {STR.puzzles.toPick}
        </Link>
      </div>
    </div>
  );
}


export function PuzzleRun({
  card,
  outcome,
  sending,
  sendError,
  onAttempt,
  onNext,
  onRetry,
}: {
  card: PuzzleNextResponse;
  outcome: PuzzleCompleteResponse | null;
  sending: boolean;
  sendError: boolean;
  onAttempt: (attempt: SolvedAttempt) => void;
  onNext: () => void;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      
      <PositionBoardBody
        key={card.puzzleId}
        position={card.position}
        onAttempt={onAttempt}
        allowEngine={false}
        header={<PuzzleRunHeader card={card} />}
      />

      {sending ? <p className="text-sm text-ink-2">{STR.puzzles.sending}</p> : null}

      {sendError ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-sm text-miss">
            {STR.puzzles.sendError}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            {STR.common.retry}
          </Button>
        </div>
      ) : null}

      {outcome ? <PuzzleOutcome outcome={outcome} onNext={onNext} /> : null}
    </div>
  );
}
