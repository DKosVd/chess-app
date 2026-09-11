import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import type { DrillGame, DrillItem, DrillKind, DrillMode } from '@/api/drills';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { turnOf } from '@/features/board/chess-utils';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { drillNextQueryOptions } from './queries';
import { useDrillAttempt } from './use-drill-attempt';
import { useDrillSolver } from './use-drill-solver';


function DrillRunnerHeader({ kind }: { kind: DrillKind }) {
  return (
    <div className="max-w-xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.drills.kicker}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.drills.kinds[kind]}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{STR.drills.kindHints[kind]}</p>
    </div>
  );
}


function DrillNotice({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{STR.drills.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <p className="text-sm text-ink-muted">{text}</p>
        <div className="flex items-center gap-3">
          {onRetry ? (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {STR.common.retry}
            </Button>
          ) : null}
          <Link
            href={ROUTES.trainingRoom}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
          >
            {STR.drills.back}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}


function gameLine(game: DrillGame): string | null {
  const players = [game.white, game.black].filter(Boolean).join(' — ');
  const year = game.playedOn?.slice(0, 4);
  if (players && year) return `${players}, ${year}`;
  if (players) return players;
  return year ?? null;
}


function DrillCardRunner({ item, onNext }: { item: DrillItem; onNext: () => void }) {
  const attempt = useDrillAttempt();
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];

  const solver = useDrillSolver(item, (answer) =>
    attempt.mutate({ id: item.id, body: { correct: answer.correct } }),
  );

  
  const sideToMove = item.colorToMove ?? turnOf(solver.fen);
  const orientation: 'white' | 'black' = sideToMove === 'b' ? 'black' : 'white';
  const meta = item.game ? gameLine(item.game) : null;
  const answer = solver.answer;

  const sendAgain = () => {
    if (answer) attempt.mutate({ id: item.id, body: { correct: answer.correct } });
  };

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <InteractiveBoard
        fen={solver.fen}
        orientation={orientation}
        squareStyles={solver.squareStyles}
        lightSquare={theme.light}
        darkSquare={theme.dark}
        showNotation={prefs.showNotation}
        onPieceDrop={solver.makeDrop}
        onSquareClick={solver.selectSquare}
      />

      <div className="flex w-full flex-col gap-3 lg:w-72">
        <p className="tabular text-xs text-ink-faint">
          {STR.drills.rating}: {item.rating}
        </p>
        {meta ? <p className="text-xs text-ink-muted">{meta}</p> : null}

        {answer ? (
          <>
            <p
              role="alert"
              className={cn(
                'rounded-md border px-3 py-2 text-sm font-medium',
                answer.correct
                  ? 'border-success/30 bg-success/10 text-success'
                  : 'border-danger/30 bg-danger/10 text-danger',
              )}
            >
              {answer.correct ? STR.drills.correct : STR.drills.wrong}
            </p>
            {answer.expected ? (
              <p className="text-sm text-ink-muted">
                {STR.drills.expected}: <span className="font-mono text-ink">{answer.expected}</span>
              </p>
            ) : null}
            {attempt.isError ? (
              <p role="alert" className="text-sm text-danger">
                {STR.drills.attemptError}
              </p>
            ) : null}
            <Button
              type="button"
              disabled={attempt.isPending}
              onClick={attempt.isError ? sendAgain : onNext}
            >
              {attempt.isPending
                ? STR.drills.sending
                : attempt.isError
                  ? STR.common.retry
                  : STR.drills.next}
            </Button>
          </>
        ) : (
          <p className="text-sm text-ink-muted">{STR.drills.answerHint}</p>
        )}
      </div>
    </div>
  );
}


function DrillRunnerBody({ kind, mode }: { kind: DrillKind; mode: DrillMode }): ReactNode {
  const query = useQuery(drillNextQueryOptions(kind, mode));

  if (query.isPending) return <RouteLoading />;

  if (query.isError) {
    const empty = query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;
    return (
      <DrillNotice
        text={empty ? STR.drills.empty : STR.drills.errorLoad}
        onRetry={empty ? undefined : () => void query.refetch()}
      />
    );
  }

  const item = query.data.items[0];
  if (!item) return <DrillNotice text={STR.drills.empty} />;

  return <DrillCardRunner key={item.id} item={item} onNext={() => void query.refetch()} />;
}


export function DrillRunner({ kind, mode }: { kind: DrillKind; mode: DrillMode }) {
  return (
    <div className="flex flex-col gap-6">
      <DrillRunnerHeader kind={kind} />
      <DrillRunnerBody kind={kind} mode={mode} />
    </div>
  );
}
