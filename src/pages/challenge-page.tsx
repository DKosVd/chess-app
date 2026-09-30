import { memo, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowRight, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { PageHeader } from '@/components/ui/page-header';
import { AreaLoader } from '@/components/ui/loader';
import { BoardLayout } from '@/features/board/board-layout';
import { orientationForSide, turnOf } from '@/features/board/chess-utils';
import { GameHistoryNav } from '@/features/board/game-history';
import { MoveList } from '@/features/board/move-list';
import { useBoardFlip } from '@/features/board/use-board-flip';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { useBoardLook } from '@/features/board-prefs/use-board-look';
import { useAuth } from '@/features/auth/use-auth';
import { useAccess } from '@/features/access/use-access';
import { PaidPlaceholder } from '@/features/access/paid-placeholder';
import { ChallengeReview } from '@/features/challenge/challenge-review';
import { ChallengeProgress } from '@/features/challenge/challenge-progress';
import {
  CHALLENGE_MAX_ERRORS,
  challengeProgress,
  challengeRules,
  errorsAreCritical,
  finishReasonText,
  scoreLabel,
  type ChallengeFinishReason,
  type ChallengePuzzleDetail,
  type ChallengePuzzleResult,
} from '@/features/challenge/constants';
import { useChallenge } from '@/features/challenge/use-challenge';
import { useChallengeFocus } from '@/features/challenge/use-challenge-focus';
import { useLeaderboard } from '@/features/challenge/use-leaderboard';
import { useChallengePuzzle, type PuzzleResult } from '@/features/challenge/use-challenge-puzzle';
import { solutionFromCard, type SolutionLine } from '@/features/board/solution';
import { PositionNotice } from '@/features/session/position-player';
import { usePlayedHistory } from '@/features/session/use-played-history';
import { TaskActions } from '@/features/task-actions/task-actions';
import type { TaskExit } from '@/features/task-actions/constants';
import type { LeaderboardEntry, LichessPuzzleCard } from '@/api/challenge';
import { cn } from '@/lib/cn';
import { formatTime } from '@/lib/format-time';
import { longDate } from '@/lib/format-date';
import { pluralForm } from '@/lib/plural';
import { LoadingArea } from '@/components/ui/loader';
import { STR } from '@/ui/strings';


function secondsLeft(startedAt: number | null, timeLimit: number): number {
  if (startedAt === null) return timeLimit;
  const spent = Math.floor((Date.now() - startedAt) / 1000);
  return Math.max(0, timeLimit - Math.max(0, spent));
}


function ChallengeHeader({ date, compact = false }: { date?: string; compact?: boolean }) {
  return (
    <PageHeader
      title={STR.challenge.title}
      description={STR.challenge.lead}
      meta={date ? longDate(date, STR.date.months) : undefined}
      compact={compact}
    />
  );
}


function LeaderboardCard({ children }: { children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.challenge.leaderboardTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">{children}</CardContent>
    </Card>
  );
}


function LeaderboardPanel({
  entries,
  error,
  myUserId,
  onRetry,
}: {
  entries: LeaderboardEntry[] | undefined;
  
  error?: boolean;
  myUserId: string | undefined;
  
  onRetry: () => void;
}) {
  if (error) {
    return (
      <LeaderboardCard>
        <p role="alert" className="text-sm text-miss-text">
          {STR.challenge.leaderboardError}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="self-start">
          {STR.common.retry}
        </Button>
      </LeaderboardCard>
    );
  }

  if (entries === undefined) {
    return (
      <LeaderboardCard>
        <LoadingArea />
      </LeaderboardCard>
    );
  }

  if (entries.length === 0) {
    return (
      <LeaderboardCard>
        <p className="text-sm text-ink-2">{STR.challenge.noResults}</p>
      </LeaderboardCard>
    );
  }

  return (
    <LeaderboardCard>
      
      <p className="text-[13px] text-ink-2">{STR.challenge.leaderboardHint}</p>
      <ol aria-label={STR.challenge.leaderboardTitle} className="flex flex-col gap-1.5">
        {entries.map((entry) => {
          const isMe = entry.userId === myUserId;
          return (
            <li
              key={entry.userId}
              className={cn(
                'flex flex-col gap-0.5 rounded-md border px-3 py-2',
                isMe
                  ? 'border-accent-edge bg-accent-soft text-ink'
                  : 'border-border bg-surface text-ink',
              )}
            >
              
              <span className="flex min-w-0 items-baseline gap-2 text-sm">
                <span className="figure shrink-0 text-[13px] text-ink-3">{entry.rank}</span>
                <span className="truncate" title={entry.displayName}>
                  {entry.displayName}
                </span>
                {isMe && (
                  <span className="ml-auto shrink-0 text-[13px] text-accent-text">
                    {STR.challenge.myRow}
                  </span>
                )}
              </span>
              
              <span className="figure text-[13px] text-ink-2">
                {STR.challenge.runSolved} {entry.correct} {STR.challenge.outOf}{' '}
                {entry.correct + entry.errors}
                <span aria-hidden="true"> · </span>
                {STR.challenge.runErrors} {entry.errors}
                <span aria-hidden="true"> · </span>
                {STR.challenge.timeText} {formatTime(entry.timeSpentSeconds)}
              </span>
            </li>
          );
        })}
      </ol>
    </LeaderboardCard>
  );
}


function ReadyPanel({
  count,
  timeLimit,
  onStart,
  leaderboard,
  leaderboardError,
  onRetryLeaderboard,
  myUserId,
}: {
  count: number;
  timeLimit: number;
  onStart: () => void;
  leaderboard: LeaderboardEntry[] | undefined;
  leaderboardError: boolean;
  onRetryLeaderboard: () => void;
  myUserId: string | undefined;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      
      <Card className="w-full">
        
        <CardContent className="flex flex-col gap-6 pt-5">
          <div className="flex flex-wrap items-baseline gap-x-10 gap-y-4">
            <Figure value={count} label={pluralForm(count, STR.challenge.puzzleCount)} size="lg" />
            <Figure value={formatTime(timeLimit)} label={STR.challenge.limit} size="lg" />
          </div>
          
          <p className="max-w-[68ch] text-sm text-ink-2">{challengeRules()}</p>
          
          <div className="flex flex-col items-start gap-1.5">
            
            <p className="text-[13px] text-ink-2">{STR.challenge.startPrice}</p>
            <Button type="button" size="lg" onClick={onStart}>
              {STR.challenge.start}
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </CardContent>
      </Card>
      <LeaderboardPanel
        entries={leaderboard}
        error={leaderboardError}
        myUserId={myUserId}
        onRetry={onRetryLeaderboard}
      />
    </div>
  );
}


function PuzzleMeta({
  puzzle,
  index,
  total,
  date,
}: {
  puzzle: LichessPuzzleCard;
  index: number;
  total: number;
  
  date?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <ChallengeHeader compact date={date} />
      <p className="text-[13px] text-ink-3">
        {index + 1} {STR.challenge.puzzleOf} {total}
        <span aria-hidden="true"> · </span>
        {STR.challenge.puzzleIdLabel}{' '}
        <span className="font-mono text-ink-2">{puzzle.puzzleId}</span>
        {typeof puzzle.rating === 'number' && (
          <>
            <span aria-hidden="true"> · </span>
            {STR.challenge.puzzleRatingLabel}{' '}
            <span className="figure text-ink-2">{puzzle.rating}</span>
          </>
        )}
      </p>
    </div>
  );
}


function RunStatus({
  correct,
  errors,
  timeLimit,
  startedAt,
  onExpire,
}: {
  correct: number;
  errors: number;
  timeLimit: number;
  
  startedAt: number | null;
  onExpire: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span
        role="status"
        aria-label={scoreLabel(correct, errors)}
        className="figure text-sm text-ink-2"
      >
        {STR.challenge.runSolved} <span className="font-semibold text-good-text">{correct}</span>
        <span className="mx-1 text-ink-3">·</span>
        {STR.challenge.runErrors}{' '}
        <span className={cn('font-semibold', errors > 0 ? 'text-miss-text' : 'text-ink-3')}>
          {errors}
        </span>{' '}
        <span className="text-ink-3">/ {CHALLENGE_MAX_ERRORS}</span>
      </span>
      <RunningTimer startedAt={startedAt} timeLimit={timeLimit} onExpire={onExpire} />
    </div>
  );
}


const ChallengePuzzle = memo(function ChallengePuzzle({
  puzzle,
  index,
  total,
  date,
  correct,
  errors,
  results,
  submitting,
  timeLimit,
  startedAt,
  onExpire,
  onDone,
  exit,
}: {
  puzzle: LichessPuzzleCard;
  
  index: number;
  total: number;
  
  date?: string;
  correct: number;
  errors: number;
  
  results: readonly ChallengePuzzleResult[];
  
  submitting: boolean;
  timeLimit: number;
  
  startedAt: number | null;
  onExpire: () => void;
  onDone: (result: PuzzleResult, detail: ChallengePuzzleDetail) => void;
  
  exit: TaskExit;
}) {
  
  
  const line = solutionFromCard(puzzle);
  if (!line)
    return (
      <PositionNotice
        header={<PuzzleMeta puzzle={puzzle} index={index} total={total} date={date} />}
        text={STR.common.noSolution}
      />
    );

  return (
    <ChallengePuzzleBoard
      line={line}
      header={<PuzzleMeta puzzle={puzzle} index={index} total={total} date={date} />}
      index={index}
      total={total}
      correct={correct}
      errors={errors}
      results={results}
      submitting={submitting}
      timeLimit={timeLimit}
      startedAt={startedAt}
      onExpire={onExpire}
      onDone={onDone}
      exit={exit}
    />
  );
});


const ChallengePuzzleBoard = memo(function ChallengePuzzleBoard({
  line,
  header,
  index,
  total,
  correct,
  errors,
  results,
  submitting,
  timeLimit,
  startedAt,
  onExpire,
  onDone,
  exit,
}: {
  line: SolutionLine;
  
  header: ReactNode;
  
  index: number;
  
  total: number;
  correct: number;
  errors: number;
  
  results: readonly ChallengePuzzleResult[];
  submitting: boolean;
  timeLimit: number;
  
  startedAt: number | null;
  onExpire: () => void;
  onDone: (result: PuzzleResult, detail: ChallengePuzzleDetail) => void;
  
  exit: TaskExit;
}) {
  const {
    fen,
    startFen,
    moves,
    phase,
    expectedSan,
    skip,
    squareStyles,
    makeDrop,
    selectSquare,
    promotion,
    pickPromotion,
    cancelPromotion,
  } = useChallengePuzzle(line, onDone);
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();
  
  const history = usePlayedHistory(startFen, fen, moves);
  
  
  const orientation = orientationForSide(turnOf(line.fen), flip.flipped);

  const solved = phase === 'solved';
  const failed = phase === 'failed';
  const skipped = phase === 'skipped';

  return (
    <BoardLayout
      header={header}
      turn={phase === 'solving' ? turnOf(fen) : null}
      flip={flip}
      board={
        <InteractiveBoard
          fen={history.fen}
          lastMove={history.lastMove}
          orientation={orientation}
          
          
          squareStyles={history.viewing ? undefined : squareStyles}
          look={look}
          showNotation={prefs.showNotation}
          onPieceDrop={history.viewing ? undefined : makeDrop}
          onSquareClick={history.viewing ? undefined : selectSquare}
          promotion={history.viewing ? null : promotion}
          onPromotionPick={pickPromotion}
          onPromotionCancel={cancelPromotion}
        />
      }
      panel={
        <>
          <GameHistoryNav
            canPrev={history.canPrev}
            canNext={history.canNext}
            onStart={history.toStart}
            onPrev={history.toPrev}
            onNext={history.toNext}
            onEnd={history.toEnd}
          />
          <MoveList tokens={history.tokens} currentId={history.currentId} onJump={history.jumpTo} />
          {history.viewing ? (
            <p role="status" className="text-[13px] text-hint-text">
              {STR.session.historyViewing}
            </p>
          ) : null}
          
          <div className="flex flex-col gap-2 rounded-md border border-border bg-surface-2 px-3 py-2">
            <ChallengeProgress items={challengeProgress(total, results, index)} />
            <RunStatus
              correct={correct}
              errors={errors}
              timeLimit={timeLimit}
              startedAt={startedAt}
              onExpire={onExpire}
            />
          </div>
          
          {errorsAreCritical(errors) && (
            <p role="alert" className="text-sm text-hint-text">
              {STR.challenge.errorsWarning}
            </p>
          )}
          
          
          {submitting && (
            <p role="status" className="text-sm text-ink-2">
              {STR.challenge.sending}
            </p>
          )}
          {!submitting ? (
            <TaskActions onSkip={phase === 'solving' ? skip : undefined} exit={exit} />
          ) : null}
          {solved && (
            
            <p
              role="status"
              className="rounded-md border border-border-strong bg-good-soft px-3 py-2 text-sm font-medium text-good-text"
            >
              {STR.challenge.correctText}
            </p>
          )}
          {failed && (
            <div className="flex flex-col gap-1.5 rounded-md border border-border-strong bg-miss-soft px-3 py-2 text-sm">
              
              <p role="alert" className="font-medium text-miss-text">
                {STR.challenge.wrongText}
              </p>
              {expectedSan && (
                <p className="text-ink">
                  {STR.challenge.correctMove}: <span className="font-mono">{expectedSan}</span>
                </p>
              )}
            </div>
          )}
          
          {skipped && (
            <div className="flex flex-col gap-1.5 rounded-md border border-border bg-surface-2 px-3 py-2 text-sm">
              <p role="status" className="font-medium text-ink-2">
                {STR.challenge.skippedText}
              </p>
              {expectedSan && (
                <p className="text-ink">
                  {STR.challenge.correctMove}: <span className="font-mono">{expectedSan}</span>
                </p>
              )}
            </div>
          )}
        </>
      }
    />
  );
});


function RunningTimer({
  startedAt,
  timeLimit,
  onExpire,
}: {
  startedAt: number | null;
  timeLimit: number;
  onExpire: () => void;
}) {
  const [seconds, setSeconds] = useState(() => secondsLeft(startedAt, timeLimit));
  const firedRef = useRef(false);

  useEffect(() => {
    firedRef.current = false;
    const id = window.setInterval(() => {
      const left = secondsLeft(startedAt, timeLimit);
      setSeconds(left);
      if (left > 0 || firedRef.current) return;
      firedRef.current = true;
      onExpire();
    }, 1000);
    return () => window.clearInterval(id);
  }, [startedAt, timeLimit, onExpire]);

  
  
  const low = seconds <= 30;

  return (
    <span
      role="timer"
      aria-label={`${low ? STR.challenge.timeLow : STR.challenge.timeLeft} ${formatTime(seconds)}`}
      className="flex items-baseline gap-1.5"
    >
      
      <span className={cn('text-[13px]', low ? 'text-miss-text' : 'text-ink-3')}>
        {low ? STR.challenge.timeLow : STR.challenge.timeLeft}
      </span>
      <span className={cn('figure font-mono text-base', low ? 'text-miss-text' : 'text-ink')}>
        {formatTime(seconds)}
      </span>
    </span>
  );
}


function RunningPanel({
  puzzles,
  index,
  total,
  date,
  timeLimit,
  correct,
  errors,
  results,
  submitting,
  containerRef,
  startedAt,
  onExpire,
  onPuzzleDone,
  exit,
}: {
  puzzles: LichessPuzzleCard[];
  index: number;
  total: number;
  
  date?: string;
  timeLimit: number;
  correct: number;
  errors: number;
  
  results: readonly ChallengePuzzleResult[];
  
  submitting: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
  
  startedAt: number | null;
  onExpire: () => void;
  onPuzzleDone: (result: PuzzleResult, detail: ChallengePuzzleDetail) => void;
  
  exit: TaskExit;
}) {
  const puzzle = puzzles[index];
  if (!puzzle) return <AreaLoader />;

  return (
    
    
    
    <div ref={containerRef} tabIndex={-1} className="outline-none">
      <ChallengePuzzle
        key={puzzle.puzzleId}
        puzzle={puzzle}
        index={index}
        total={total}
        date={date}
        correct={correct}
        errors={errors}
        results={results}
        submitting={submitting}
        timeLimit={timeLimit}
        startedAt={startedAt}
        onExpire={onExpire}
        onDone={onPuzzleDone}
        exit={exit}
      />
    </div>
  );
}


function FinishedPanel({
  correct,
  errors,
  timeSpentSeconds,
  reason,
  results,
  notSent,
  sending,
  onRetry,
  leaderboard,
  leaderboardError,
  onRetryLeaderboard,
  myUserId,
  containerRef,
}: {
  correct: number;
  errors: number;
  timeSpentSeconds: number | undefined;
  reason: ChallengeFinishReason | null;
  results: ChallengePuzzleResult[];
  
  notSent: boolean;
  
  sending: boolean;
  onRetry: () => void;
  leaderboard: LeaderboardEntry[] | undefined;
  leaderboardError: boolean;
  onRetryLeaderboard: () => void;
  myUserId: string | undefined;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className="grid grid-cols-1 items-start gap-6 outline-none lg:grid-cols-[minmax(0,1fr)_340px]"
    >
      
      <Card className="w-full">
        <CardHeader>
          
          <CardTitle as="h2" className="flex items-center gap-2">
            <Trophy aria-hidden="true" className="size-4 text-gold-text" />
            {STR.challenge.finishTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          
          {reason && <p className="text-sm font-medium text-ink">{finishReasonText(reason)}</p>}
          {notSent ? (
            
            <div className="flex flex-col items-start gap-4">
              <p role="alert" className="text-sm text-miss-text">
                {STR.challenge.sendError}
              </p>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <Figure value={correct} label={STR.session.summarySolved} size="lg" tone="good" />
                <Figure
                  value={errors}
                  label={pluralForm(errors, STR.challenge.errorForms)}
                  size="lg"
                  tone="miss"
                />
              </div>
              <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                {STR.common.retry}
              </Button>
            </div>
          ) : sending ? (
            
            
            <div className="flex flex-col items-start gap-4">
              <p role="status" className="text-sm text-ink-2">
                {STR.challenge.sending}
              </p>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <Figure value={correct} label={STR.session.summarySolved} size="lg" tone="good" />
                <Figure
                  value={errors}
                  label={pluralForm(errors, STR.challenge.errorForms)}
                  size="lg"
                  tone="miss"
                />
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <Figure value={correct} label={STR.session.summarySolved} size="lg" tone="good" />
                <Figure
                  value={errors}
                  label={pluralForm(errors, STR.challenge.errorForms)}
                  size="lg"
                  tone="miss"
                />
                
                {typeof timeSpentSeconds === 'number' && (
                  <Figure
                    value={formatTime(timeSpentSeconds)}
                    label={STR.challenge.timeText}
                    size="lg"
                  />
                )}
              </div>
              <p className="text-sm text-ink-2">{STR.challenge.repeatHint}</p>
            </>
          )}
          
          {results.length > 0 && <ChallengeReview results={results} />}
        </CardContent>
      </Card>
      <LeaderboardPanel
        entries={leaderboard}
        error={leaderboardError}
        myUserId={myUserId}
        onRetry={onRetryLeaderboard}
      />
    </div>
  );
}


function ChallengeFlow() {
  const { user } = useAuth();
  const userId = user?.id;

  
  const challenge = useChallenge(userId);
  const leaderboard = useLeaderboard(userId, challenge.setData?.date);
  const phaseRef = useChallengeFocus<HTMLDivElement>(challenge.phase);

  
  
  
  
  const challengeExit = useMemo<TaskExit>(
    () => ({
      label: STR.challenge.exitLabel,
      onExit: challenge.abort,
    }),
    [challenge.abort],
  );

  
  
  
  const result = challenge.attempt;

  if (challenge.isLoading) return <AreaLoader />;

  
  if (challenge.notFound) {
    return (
      <div className="flex flex-col gap-6">
        <ChallengeHeader date={challenge.setData?.date} />
        <p role="status" className="max-w-xl text-sm text-ink-2">
          {STR.challenge.noneToday}
        </p>
      </div>
    );
  }

  if (challenge.isError || !challenge.setData) {
    return (
      <div className="flex flex-col gap-6">
        <ChallengeHeader date={challenge.setData?.date} />
        <div className="flex flex-col items-start gap-4">
          
          <p role="alert" className="max-w-xl text-sm text-miss-text">
            {STR.challenge.error}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={challenge.reload}>
            {STR.common.retry}
          </Button>
        </div>
      </div>
    );
  }

  if (challenge.phase === 'ready') {
    
    
    if (challenge.total === 0) {
      return (
        <div className="flex flex-col gap-6">
          <ChallengeHeader date={challenge.setData?.date} />
          <p role="status" className="max-w-xl text-sm text-ink-2">
            {STR.challenge.noneToday}
          </p>
        </div>
      );
    }
    return (
      <div className="flex flex-col gap-6">
        <ChallengeHeader date={challenge.setData?.date} />
        <ReadyPanel
          count={challenge.total}
          timeLimit={challenge.timeLimit}
          onStart={challenge.start}
          leaderboard={leaderboard.data}
          leaderboardError={leaderboard.isError}
          onRetryLeaderboard={leaderboard.refetch}
          myUserId={userId}
        />
      </div>
    );
  }

  if (challenge.phase === 'running') {
    
    
    return (
      <RunningPanel
        containerRef={phaseRef}
        puzzles={challenge.puzzles}
        index={challenge.index}
        total={challenge.total}
        date={challenge.setData?.date}
        timeLimit={challenge.timeLimit}
        correct={challenge.correct}
        errors={challenge.errors}
        results={challenge.results}
        submitting={challenge.submitting}
        startedAt={challenge.startedAt}
        onExpire={challenge.expire}
        onPuzzleDone={challenge.onPuzzleDone}
        exit={challengeExit}
      />
    );
  }

  if (challenge.phase === 'finished') {
    return (
      <div className="flex flex-col gap-6">
        <ChallengeHeader date={challenge.setData?.date} />
        <FinishedPanel
          containerRef={phaseRef}
          correct={result?.correct ?? challenge.correct}
          errors={result?.errors ?? challenge.errors}
          timeSpentSeconds={result?.timeSpentSeconds}
          reason={challenge.reason}
          results={challenge.results}
          notSent={challenge.submitFailed}
          sending={challenge.submitting && !result}
          onRetry={challenge.retrySubmit}
          leaderboard={leaderboard.data}
          leaderboardError={leaderboard.isError}
          onRetryLeaderboard={leaderboard.refetch}
          myUserId={userId}
        />
      </div>
    );
  }

  return <AreaLoader />;
}


function ChallengeLockedBody() {
  return (
    <div className="flex flex-col gap-6">
      <ChallengeHeader />
      <PaidPlaceholder />
    </div>
  );
}


function ChallengeBody() {
  const { status, canAccess } = useAccess();

  
  if (status !== 'ready') return <AreaLoader />;
  if (!canAccess('challenge')) return <ChallengeLockedBody />;

  return <ChallengeFlow />;
}


export function ChallengePage() {
  return <ChallengeBody />;
}
