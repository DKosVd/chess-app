import { useCallback, useMemo } from 'react';
import { Link, useLocation } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import type { PuzzleCompleteResponse, PuzzleNextResponse } from '@/api/puzzles';
import { solutionFromCard } from '@/features/board/utils/solution';
import { PositionNotice, SolutionBoardBody } from '@/features/session/components/position-player';
import { type SolvedAttempt } from '@/features/session/utils/position-solver';
import { cn } from '@/lib/cn';
import { RATING_DELTA_TONE_CLASS, formatRating } from '@/lib/rating-delta';
import { STR } from '@/ui/strings';
import { TaskNextRow } from '@/features/task-actions/components/task-next-row';
import { STATUS_STRIP_CLASS, VERDICT_REGION_CLASS } from '@/ui/tone';
import { PUZZLES_HUB_HREF, formatRatingDelta, poolLabel } from '@/features/puzzles/constants';
import { PuzzleAutoNextToggle } from './puzzle-auto-next-toggle';
import {
  categoryNameOf,
  ratingChangeOf,
  ratingDeltaSign,
  type PuzzleRatingsView,
} from '@/features/puzzles/utils/puzzle-ratings';


function PuzzleRunHeader({ card }: { card: PuzzleNextResponse }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {STR.puzzles.cardKicker}
      </h1>
      
      <p className="sr-only">
        №{card.puzzleId}
        <span aria-hidden="true"> · </span>
        {poolLabel(card.angle)}
      </p>
    </div>
  );
}


function PuzzleRunMeta({ ratings }: { ratings: PuzzleRatingsView }) {
  const categoryRating = ratings.category?.rating?.rating;
  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-3">
        {ratings.category ? (
          <div className="flex flex-col gap-0.5">
            <dt className="text-[14px] leading-tight text-ink-3">
              {STR.puzzles.categoryRatingLabel}
            </dt>
            <dd className="text-[17px] leading-tight text-ink-2">{ratings.category.name}</dd>
            {categoryRating != null ? (
              <dd className="figure text-[24px] leading-none font-semibold text-ink">
                {formatRating(categoryRating)}
              </dd>
            ) : (
              <dd className="text-[14px] leading-tight text-ink-3">
                {STR.puzzles.categoryRatingNone}
              </dd>
            )}
          </div>
        ) : null}
        <div className="flex flex-col gap-0.5">
          <dt className="text-[14px] leading-tight text-ink-3">{STR.puzzles.overallRatingLabel}</dt>
          <dd className="figure text-[24px] leading-none font-semibold text-ink">
            {ratings.overall != null ? (
              formatRating(ratings.overall)
            ) : (
              <span className="text-[14px] leading-tight font-normal text-ink-3">
                {STR.puzzles.ratingUnknown}
              </span>
            )}
          </dd>
        </div>
      </dl>
      
      <PuzzleAutoNextToggle />
    </div>
  );
}


function RatingLine({
  title,
  after,
  delta,
}: {
  
  title: string;
  after: number | null | undefined;
  delta: number | null | undefined;
}) {
  const change = ratingChangeOf(after, delta);
  return (
    <p className="text-sm text-ink-2">
      {title}:{' '}
      
      {change ? (
        <span className="whitespace-nowrap">
          {STR.puzzles.ratingBefore} {formatRating(change.before)} <span aria-hidden="true">→</span>{' '}
          {STR.puzzles.ratingAfter}
        </span>
      ) : null}{' '}
      
      <span className="whitespace-nowrap">
        <span className="font-medium tabular-nums text-ink">
          {after != null ? formatRating(after) : STR.puzzles.ratingUnknown}
        </span>{' '}
        {change ? (
          <span
            className={cn('tabular-nums', RATING_DELTA_TONE_CLASS[ratingDeltaSign(change.delta)])}
          >
            {formatRatingDelta(change.delta)}
          </span>
        ) : null}
      </span>
    </p>
  );
}


function PuzzleOutcome({
  outcome,
  hinted,
  errored,
  onNext,
}: {
  outcome: PuzzleCompleteResponse;
  
  hinted: boolean;
  
  errored: boolean;
  onNext: () => void;
}) {
  
  
  
  const verdict = outcome.win
    ? STR.puzzles.winText
    : hinted
      ? STR.puzzles.hintLossText
      : errored
        ? STR.puzzles.errorLossText
        : STR.puzzles.lossText;

  return (
    <div className="flex flex-col gap-3">
      <p
        role="status"
        className={cn(
          STATUS_STRIP_CLASS,
          outcome.win ? VERDICT_REGION_CLASS.success : VERDICT_REGION_CLASS.danger,
        )}
      >
        {verdict}
      </p>
      
      {outcome.ratingTag && outcome.tagRating != null ? (
        <RatingLine
          title={categoryNameOf(outcome.ratingKind, outcome.ratingTag)}
          after={outcome.tagRating}
          delta={outcome.tagRatingDelta}
        />
      ) : null}
      <RatingLine
        title={STR.puzzles.overallRatingLabel}
        after={outcome.puzzleRating}
        delta={outcome.ratingDelta}
      />
      <TaskNextRow onNext={onNext} label={STR.puzzles.next} />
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
      <p role="alert" className="text-sm text-miss-text">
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
  ratings,
  outcome,
  hinted,
  errored,
  sending,
  sendError,
  onAttempt,
  onNext,
  onRetry,
}: {
  card: PuzzleNextResponse;
  
  ratings: PuzzleRatingsView;
  outcome: PuzzleCompleteResponse | null;
  
  hinted: boolean;
  
  errored: boolean;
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
  
  const closeWithShownSolution = useCallback(
    (closed: SolvedAttempt) => onAttempt(closed),
    [onAttempt],
  );

  
  const panelExtra = (
    <>
      {sending ? (
        <p role="status" className="text-sm text-ink-2">
          {STR.puzzles.sending}
        </p>
      ) : null}
      {sendError ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-sm text-miss-text">
            {STR.puzzles.sendError}
          </p>
          <Button variant="outline" onClick={onRetry}>
            {STR.common.retry}
          </Button>
        </div>
      ) : null}
    </>
  );

  
  const result = outcome ? (
    <PuzzleOutcome outcome={outcome} hinted={hinted} errored={errored} onNext={onNext} />
  ) : null;
  
  
  
  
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
        
        mateWins
        
        
        submitOnSolve="delayed"
        
        hintNotice={STR.puzzles.hintNotice}
        
        wrongNotice={STR.puzzles.errorNotice}
        
        verdictInPanel
        
        moves="nav"
        header={<PuzzleRunHeader card={card} />}
        meta={<PuzzleRunMeta ratings={ratings} />}
        exit={exit}
        
        onRevealSolved={closeWithShownSolution}
        revealSkip={false}
        
        panelExtra={panelExtra}
        result={result}
      />
    </div>
  );
}
