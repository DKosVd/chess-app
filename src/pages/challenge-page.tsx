import { memo, useEffect, useRef, useState, type RefObject } from 'react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import type { Position } from '@/api/session';
import { useAuth } from '@/features/auth/use-auth';
import { useTier } from '@/features/profile/use-profile';
import { ChallengeReview } from '@/features/challenge/challenge-review';
import {
  CHALLENGE_MAX_ERRORS,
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
import type { LeaderboardEntry } from '@/api/challenge';
import { cn } from '@/lib/cn';
import { formatTime } from '@/lib/format-time';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function ChallengeHeader() {
  return (
    <div className="max-w-xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.challenge.kicker}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.challenge.title}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{STR.challenge.lead}</p>
    </div>
  );
}


function ChallengeLiteGate() {
  return (
    <Card className="max-w-xl border-dashed border-border-strong">
      <CardHeader>
        <CardTitle>{STR.challenge.liteGateTitle}</CardTitle>
        <CardDescription>{STR.challenge.liteGateText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link href={ROUTES.billing} className={cn(buttonVariants({ size: 'sm' }))}>
          {STR.challenge.liteGateCta}
        </Link>
      </CardContent>
    </Card>
  );
}


function LeaderboardPanel({
  entries,
  myUserId,
}: {
  entries: LeaderboardEntry[] | undefined;
  myUserId: string | undefined;
}) {
  if (entries === undefined) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{STR.challenge.leaderboardTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-ink-muted">{STR.common.loading}</p>
        </CardContent>
      </Card>
    );
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{STR.challenge.leaderboardTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-ink-muted">{STR.challenge.noResults}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.challenge.leaderboardTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="flex flex-col gap-1.5">
          {entries.map((entry) => {
            const isMe = entry.userId === myUserId;
            return (
              <li
                key={entry.userId}
                className={cn(
                  'grid grid-cols-[1.75rem_1fr_auto] items-center gap-2 rounded-md border px-3 py-2 text-sm',
                  isMe
                    ? 'border-primary/50 bg-primary/10 text-ink'
                    : 'border-border bg-surface-2/60 text-ink',
                )}
              >
                <span className="tabular text-ink-faint">{entry.rank}</span>
                <span className="truncate">
                  {entry.displayName}
                  {isMe && (
                    <span className="ml-2 text-xs text-primary">· {STR.challenge.myRow}</span>
                  )}
                </span>
                <span className="tabular text-xs text-ink-muted">
                  {entry.correct}/{entry.correct + entry.errors} ·{' '}
                  {formatTime(entry.timeSpentSeconds)}
                </span>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}


function ReadyPanel({
  count,
  timeLimit,
  onStart,
  leaderboard,
  myUserId,
}: {
  count: number;
  timeLimit: number;
  onStart: () => void;
  leaderboard: LeaderboardEntry[] | undefined;
  myUserId: string | undefined;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>{STR.challenge.kicker}</CardTitle>
          <CardDescription>{STR.challenge.lead}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex gap-3">
            <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
              <p className="tabular text-2xl font-semibold text-ink">{count}</p>
              <p className="text-xs text-ink-faint">{STR.challenge.count}</p>
            </div>
            <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
              <p className="tabular text-2xl font-semibold text-ink">{formatTime(timeLimit)}</p>
              <p className="text-xs text-ink-faint">{STR.challenge.limit}</p>
            </div>
          </div>
          <Button type="button" onClick={onStart} className="self-start">
            {STR.challenge.start}
          </Button>
        </CardContent>
      </Card>
      <LeaderboardPanel entries={leaderboard} myUserId={myUserId} />
    </div>
  );
}


const ChallengePuzzle = memo(function ChallengePuzzle({
  puzzle,
  puzzleIndex,
  total,
  onDone,
}: {
  puzzle: Position;
  puzzleIndex: number;
  total: number;
  onDone: (result: PuzzleResult, detail: ChallengePuzzleDetail) => void;
}) {
  const {
    fen,
    phase,
    feedback,
    expectedSan,
    squareStyles,
    makeDrop,
    selectSquare,
    promotion,
    pickPromotion,
    cancelPromotion,
  } = useChallengePuzzle(puzzle, onDone);
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];
  
  const userAtBottom: 'white' | 'black' = puzzle.sideToMove === 'b' ? 'black' : 'white';
  const orientation: 'white' | 'black' =
    prefs.boardOrientation === 'black'
      ? userAtBottom === 'black'
        ? 'white'
        : 'black'
      : userAtBottom;

  const solved = phase === 'solved';
  const failed = phase === 'failed';

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <InteractiveBoard
        fen={fen}
        orientation={orientation}
        squareStyles={squareStyles}
        lightSquare={theme.light}
        darkSquare={theme.dark}
        showNotation={prefs.showNotation}
        onPieceDrop={makeDrop}
        onSquareClick={selectSquare}
        promotion={promotion}
        onPromotionPick={pickPromotion}
        onPromotionCancel={cancelPromotion}
      />

      <div className="flex w-full flex-col gap-3 lg:w-64">
        <p className="tabular text-sm text-ink-faint">
          {STR.challenge.title} · {puzzleIndex + 1} {STR.challenge.puzzleOf} {total}
        </p>
        {feedback === 'wrong' && !failed && (
          <p role="alert" className="text-sm text-danger">
            {STR.challenge.wrongText}
          </p>
        )}
        {solved && (
          <p className="rounded-md border border-border-strong bg-success/10 px-3 py-2 text-sm font-medium text-success">
            {STR.challenge.correctText}
          </p>
        )}
        {failed && (
          <div className="flex flex-col gap-1.5 rounded-md border border-border-strong bg-danger/10 px-3 py-2 text-sm">
            <p className="font-medium text-danger">{STR.challenge.wrongText}</p>
            {expectedSan && (
              <p className="text-ink">
                {STR.challenge.correctMove}: <span className="font-mono">{expectedSan}</span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
});


function RunningTimer({ timeLimit, onExpire }: { timeLimit: number; onExpire: () => void }) {
  const [seconds, setSeconds] = useState(timeLimit);
  const firedRef = useRef(false);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          window.clearInterval(timer);
          if (!firedRef.current) {
            firedRef.current = true;
            onExpire();
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [seconds, onExpire]);

  return (
    <span className={cn('tabular font-mono text-base', seconds <= 30 ? 'text-danger' : 'text-ink')}>
      {formatTime(seconds)}
    </span>
  );
}


function RunningPanel({
  puzzles,
  index,
  total,
  timeLimit,
  correct,
  errors,
  containerRef,
  onExpire,
  onPuzzleDone,
}: {
  puzzles: Position[];
  index: number;
  total: number;
  timeLimit: number;
  correct: number;
  errors: number;
  containerRef: RefObject<HTMLDivElement | null>;
  onExpire: () => void;
  onPuzzleDone: (result: PuzzleResult, detail: ChallengePuzzleDetail) => void;
}) {
  const puzzle = puzzles[index];
  if (!puzzle) return <RouteLoading />;

  return (
    <div ref={containerRef} tabIndex={-1} className="flex max-w-3xl flex-col gap-4 outline-none">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface-2/60 px-4 py-3">
        <p className="text-sm text-ink-muted">
          {STR.challenge.title} · {index + 1} {STR.challenge.puzzleOf} {total}
        </p>
        <div className="flex items-center gap-4">
          
          <span
            role="status"
            aria-label={scoreLabel(correct, errors)}
            className="tabular text-sm text-ink-muted"
          >
            {STR.challenge.runSolved} <span className="font-semibold text-success">{correct}</span>
            <span className="mx-1 text-ink-faint">·</span>
            {STR.challenge.runErrors}{' '}
            <span className={cn('font-semibold', errors > 0 ? 'text-danger' : 'text-ink-faint')}>
              {errors}
            </span>{' '}
            <span className="text-ink-faint">/ {CHALLENGE_MAX_ERRORS}</span>
          </span>
          <RunningTimer timeLimit={timeLimit} onExpire={onExpire} />
        </div>
      </div>

      {errorsAreCritical(errors) && (
        <p role="alert" className="text-sm text-warning">
          {STR.challenge.errorsWarning}
        </p>
      )}

      <ChallengePuzzle
        key={puzzles[index].id}
        puzzle={puzzle}
        puzzleIndex={index}
        total={total}
        onDone={onPuzzleDone}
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
  alreadyDone,
  leaderboard,
  myUserId,
  containerRef,
}: {
  correct: number;
  errors: number;
  timeSpentSeconds: number | undefined;
  reason: ChallengeFinishReason | null;
  results: ChallengePuzzleResult[];
  alreadyDone: boolean;
  leaderboard: LeaderboardEntry[] | undefined;
  myUserId: string | undefined;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className="grid grid-cols-1 items-start gap-6 outline-none lg:grid-cols-[minmax(0,1fr)_340px]"
    >
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>{STR.challenge.finishTitle}</CardTitle>
          {alreadyDone && !timeSpentSeconds && (
            <CardDescription>{STR.challenge.alreadyText}</CardDescription>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {typeof timeSpentSeconds === 'number' ? (
            <>
              
              {reason && <p className="text-sm font-medium text-ink">{finishReasonText(reason)}</p>}
              <div className="flex flex-wrap gap-3">
                <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
                  <p className="tabular text-2xl font-semibold text-success">{correct}</p>
                  <p className="text-xs text-ink-faint">{STR.session.summarySolved}</p>
                </div>
                <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
                  <p className="tabular text-2xl font-semibold text-danger">{errors}</p>
                  <p className="text-xs text-ink-faint">{STR.challenge.errorsText}</p>
                </div>
                <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
                  <p className="tabular text-2xl font-semibold text-ink">
                    {formatTime(timeSpentSeconds)}
                  </p>
                  <p className="text-xs text-ink-faint">{STR.challenge.timeText}</p>
                </div>
              </div>
              <p className="text-sm text-ink-muted">{STR.challenge.alreadyText}</p>
            </>
          ) : (
            <p className="text-sm text-ink-muted">{STR.challenge.alreadyTitle}</p>
          )}
          
          {results.length > 0 && <ChallengeReview results={results} />}
        </CardContent>
      </Card>
      <LeaderboardPanel entries={leaderboard} myUserId={myUserId} />
    </div>
  );
}


function ChallengeBody() {
  const { user } = useAuth();
  const tier = useTier();
  const userId = user?.id;
  const isFree = tier === 'FREE';

  
  const challenge = useChallenge(userId);
  const leaderboard = useLeaderboard(userId, challenge.setData?.date);
  const phaseRef = useChallengeFocus<HTMLDivElement>(challenge.phase);

  if (user && isFree) return <ChallengeLiteGate />;

  if (challenge.isLoading) return <RouteLoading />;

  
  if (challenge.notFound) {
    return (
      <p role="status" className="max-w-xl text-sm text-ink-muted">
        {STR.challenge.noneToday}
      </p>
    );
  }

  if (challenge.isError || !challenge.setData) {
    return (
      <p role="alert" className="max-w-xl text-sm text-danger">
        {STR.challenge.error}
      </p>
    );
  }

  if (challenge.phase === 'ready') {
    return (
      <ReadyPanel
        count={challenge.total}
        timeLimit={challenge.timeLimit}
        onStart={challenge.start}
        leaderboard={leaderboard.data}
        myUserId={userId}
      />
    );
  }

  if (challenge.phase === 'running') {
    return (
      <RunningPanel
        containerRef={phaseRef}
        puzzles={challenge.puzzles}
        index={challenge.index}
        total={challenge.total}
        timeLimit={challenge.timeLimit}
        correct={challenge.correct}
        errors={challenge.errors}
        onExpire={challenge.expire}
        onPuzzleDone={challenge.onPuzzleDone}
      />
    );
  }

  if (challenge.phase === 'finished') {
    return (
      <FinishedPanel
        containerRef={phaseRef}
        correct={challenge.attempt?.correct ?? challenge.correct}
        errors={challenge.attempt?.errors ?? challenge.errors}
        timeSpentSeconds={challenge.attempt?.timeSpentSeconds}
        reason={challenge.reason}
        results={challenge.results}
        alreadyDone
        leaderboard={leaderboard.data}
        myUserId={userId}
      />
    );
  }

  return <RouteLoading />;
}


export function ChallengePage() {
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <ChallengeHeader />
      <ChallengeBody />
    </div>
  );
}
