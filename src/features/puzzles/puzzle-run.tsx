import { useCallback, useMemo } from 'react';
import { Link, useLocation } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import type { PuzzleCompleteResponse, PuzzleNextResponse } from '@/api/puzzles';
import { solutionFromCard } from '@/features/board/solution';
import { PositionNotice, SolutionBoardBody } from '@/features/session/position-player';
import { shownSolutionAttempt, type SolvedAttempt } from '@/features/session/position-solver';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { VERDICT_TONE_CLASS } from '@/ui/tone';
import { PUZZLES_HUB_HREF, formatRatingDelta, poolLabel } from './constants';


function PuzzleRunHeader({ card }: { card: PuzzleNextResponse }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div>
        <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {STR.puzzles.cardKicker}
        </h1>
        <p className="text-[13px] text-ink-3">
          №{card.puzzleId}
          <span aria-hidden="true"> · </span>
          {poolLabel(card.angle)}
          <span aria-hidden="true"> · </span>
          {STR.puzzles.puzzleRatingLabel}{' '}
          <span className="font-medium tabular-nums text-ink">{card.puzzleRating}</span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        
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
  hinted,
  onNext,
}: {
  outcome: PuzzleCompleteResponse;
  
  hinted: boolean;
  onNext: () => void;
}) {
  
  
  const verdict = outcome.win
    ? STR.puzzles.winText
    : hinted
      ? STR.puzzles.hintLossText
      : STR.puzzles.lossText;

  return (
    <div className="flex flex-col gap-3">
      <p
        role="status"
        className={cn(
          'rounded-md border px-3 py-2 text-sm font-medium',
          outcome.win ? VERDICT_TONE_CLASS.success : VERDICT_TONE_CLASS.danger,
        )}
      >
        {verdict}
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
  hinted,
  sending,
  sendError,
  onAttempt,
  onNext,
  onRetry,
}: {
  card: PuzzleNextResponse;
  outcome: PuzzleCompleteResponse | null;
  
  hinted: boolean;
  sending: boolean;
  sendError: boolean;
  onAttempt: (attempt: SolvedAttempt) => void;
  onNext: () => void;
  onRetry: () => void;
}) {
  const [, navigate] = useLocation();
  
  const exit = useMemo(
    () => ({
      label: STR.puzzles.toPick,
      onExit: () => navigate(PUZZLES_HUB_HREF),
    }),
    [navigate],
  );
  
  const closeWithShownSolution = useCallback(() => onAttempt(shownSolutionAttempt()), [onAttempt]);

  
  const panelExtra = (
    <>
      {sending ? (
        <p role="status" className="text-sm text-ink-2">
          {STR.puzzles.sending}
        </p>
      ) : null}
      {sendError ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-sm text-miss">
            {STR.puzzles.sendError}
          </p>
          <Button variant="outline" onClick={onRetry}>
            {STR.common.retry}
          </Button>
        </div>
      ) : null}
      {outcome ? <PuzzleOutcome outcome={outcome} hinted={hinted} onNext={onNext} /> : null}
    </>
  );
  
  
  
  
  const line = useMemo(() => solutionFromCard(card), [card]);
  if (!line) {
    return (
      <div className="flex flex-col gap-4">
        <PositionNotice header={<PuzzleRunHeader card={card} />} text={STR.common.noSolution} />
        <Link
          href={PUZZLES_HUB_HREF}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'self-start')}
        >
          {STR.puzzles.toPick}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      
      <SolutionBoardBody
        key={card.puzzleId}
        line={line}
        onAttempt={onAttempt}
        allowEngine={false}
        
        mateWins
        
        hintNotice={STR.puzzles.hintNotice}
        header={<PuzzleRunHeader card={card} />}
        exit={exit}
        
        onRevealSolved={closeWithShownSolution}
        revealSkip={false}
        
        panelExtra={panelExtra}
      />
    </div>
  );
}
