import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import type { ReviewItem, ReviewStatus } from '@/api/review';
import { MiniBoard } from '@/features/board/mini-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { useAuth } from '@/features/auth/use-auth';
import { useTier } from '@/features/profile/use-profile';
import { PositionPlayer } from '@/features/session/position-player';
import { useSessionFlow } from '@/features/session/use-session-flow';
import { REVIEW_FILTERS, reviewPositionHref } from '@/features/review/constants';
import { ReviewLiteGate } from '@/features/review/review-lite-gate';
import { useReviewFavorite, useReviewPanel } from '@/features/review/use-review';
import { useReviewSummary, type ReviewSummaryRow } from '@/features/review/use-review-summary';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


const STATUS_TONE: Record<ReviewStatus, string> = {
  NONE: 'border-border bg-surface-2 text-ink-muted',
  DUE: 'border-amber-300/30 bg-amber-300/10 text-amber-300',
  LEARNING: 'border-sky-300/30 bg-sky-300/10 text-sky-300',
  MASTERED: 'border-success/30 bg-success/10 text-success',
};


function reviewDate(row: ReviewItem): string | null {
  return (row.nextReviewAt ?? row.masteredAt)?.slice(0, 10) ?? null;
}


function FavouriteButton({
  active,
  pending,
  onToggle,
}: {
  active: boolean;
  pending: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? STR.review.favouriteOn : STR.review.favouriteOff}
      disabled={pending}
      onClick={onToggle}
      className={cn(
        'grid h-8 w-8 place-items-center rounded-md border text-base transition-colors',
        active
          ? 'border-rose-300/30 bg-rose-300/10 text-rose-300'
          : 'border-border-strong bg-surface-2 text-ink-faint hover:text-ink',
        pending && 'cursor-wait opacity-60',
      )}
    >
      {active ? '♥' : '♡'}
    </button>
  );
}


function ReviewHeader() {
  return (
    <div className="max-w-xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.review.kicker}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{STR.review.title}</h1>
      <p className="mt-2 text-sm text-ink-muted">{STR.review.lead}</p>
    </div>
  );
}


function ReviewPanelHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.review.title}</CardTitle>
      <CardDescription>{STR.review.lead}</CardDescription>
    </CardHeader>
  );
}


interface RowBoard {
  orientation: 'white' | 'black';
  light: string;
  dark: string;
}


function ReviewRowItem({
  item,
  board,
  pending,
  onToggleFavourite,
}: {
  item: ReviewItem;
  board: RowBoard;
  pending: boolean;
  onToggleFavourite: () => void;
}) {
  const date = reviewDate(item);
  return (
    <li className="flex items-center gap-2">
      <Link
        href={reviewPositionHref(item.positionId)}
        aria-label={STR.review.openTask}
        className="group flex min-w-0 flex-1 items-center gap-3 rounded-md border border-border bg-surface-2/60 py-2 pr-3 pl-2 transition-colors hover:border-border-strong hover:bg-surface-2"
      >
        <MiniBoard
          fen={item.fen}
          orientation={board.orientation}
          lightSquare={board.light}
          darkSquare={board.dark}
          className="w-16 sm:w-24"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                'shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium',
                STATUS_TONE[item.reviewStatus],
              )}
            >
              {STR.review.status[item.reviewStatus]}
            </span>
            <span className="truncate text-sm font-medium text-ink">{item.topic}</span>
          </span>
          <span className="truncate pl-1 text-xs text-ink-faint">
            {item.category}
            {date ? ` · ${date}` : ''}
          </span>
        </span>
        <span
          aria-hidden
          className="shrink-0 text-sm text-ink-faint transition-transform group-hover:translate-x-0.5"
        >
          →
        </span>
      </Link>
      <FavouriteButton active={item.savedByUser} pending={pending} onToggle={onToggleFavourite} />
    </li>
  );
}


function ReviewPanelBody({ userId, onStart }: { userId: string | undefined; onStart: () => void }) {
  const panel = useReviewPanel(userId);
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];
  const rowBoard: RowBoard = {
    orientation: prefs.boardOrientation,
    light: theme.light,
    dark: theme.dark,
  };

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label={STR.review.title} className="flex flex-wrap gap-2">
        {REVIEW_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={panel.filter === filter}
            onClick={() => panel.setFilter(filter)}
            className={cn(
              'rounded-md border px-3 py-1.5 text-sm transition-colors',
              panel.filter === filter
                ? 'border-primary bg-primary text-ink-on-primary'
                : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
            )}
          >
            {STR.review.filters[filter]}
          </button>
        ))}
      </div>

      {panel.isLoading ? (
        <p className="text-sm text-ink-muted">{STR.common.loading}</p>
      ) : panel.isError ? (
        <p role="alert" className="text-sm text-danger">
          {STR.review.errorLoad}
        </p>
      ) : panel.rows.length === 0 ? (
        <p className="text-sm text-ink-muted">{STR.review.empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {panel.rows.map((item) => (
            <ReviewRowItem
              key={item.positionId}
              item={item}
              board={rowBoard}
              pending={panel.favouritePendingId === item.positionId}
              onToggleFavourite={() => panel.toggleFavourite(item.positionId)}
            />
          ))}
        </ul>
      )}

      
      {!panel.isLoading && !panel.isError && panel.totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={panel.page <= 1}
            onClick={() => panel.setPage(panel.page - 1)}
          >
            {STR.review.prevPage}
          </Button>
          <span className="tabular text-xs text-ink-faint">
            {panel.page} / {panel.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={panel.page >= panel.totalPages}
            onClick={() => panel.setPage(panel.page + 1)}
          >
            {STR.review.nextPage}
          </Button>
        </div>
      ) : null}

      <div className="flex items-center gap-3 border-t border-border pt-4">
        <Button type="button" disabled={panel.dueLoading || panel.dueCount === 0} onClick={onStart}>
          {STR.review.startReview} ({panel.dueCount})
        </Button>
        <p className="text-xs text-ink-faint">{STR.review.dueBadge}</p>
      </div>
    </div>
  );
}


function ReviewListPanel({ userId, onStart }: { userId: string | undefined; onStart: () => void }) {
  return (
    <Card className="max-w-3xl">
      <ReviewPanelHeader />
      <CardContent>
        <ReviewPanelBody userId={userId} onStart={onStart} />
      </CardContent>
    </Card>
  );
}


function ReviewSummaryHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.review.summaryTitle}</CardTitle>
      <CardDescription>{STR.review.summaryLead}</CardDescription>
    </CardHeader>
  );
}


function ReviewSummaryRowItem({
  row,
  pending,
  onToggleFavourite,
}: {
  row: ReviewSummaryRow;
  pending: boolean;
  onToggleFavourite: () => void;
}) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface-2/60 px-3 py-2">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="truncate text-sm font-medium text-ink">{row.position.topic}</p>
        <p className="text-xs text-ink-faint">{row.position.category}</p>
      </div>
      <FavouriteButton active={row.saved} pending={pending} onToggle={onToggleFavourite} />
    </li>
  );
}


function ReviewSummaryPanel({
  userId,
  positionIds,
  solved,
  skipped,
  total,
  onBackToList,
}: {
  userId: string | undefined;
  positionIds: string[];
  solved: number;
  skipped: number;
  total: number;
  onBackToList: () => void;
}) {
  const { rows, isLoading } = useReviewSummary(positionIds, userId);
  const favourite = useReviewFavorite(userId);

  return (
    <Card className="max-w-3xl">
      <ReviewSummaryHeader />
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-3">
          <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
            <p className="tabular text-2xl font-semibold text-success">{solved}</p>
            <p className="text-xs text-ink-faint">{STR.session.summarySolved}</p>
          </div>
          <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
            <p className="tabular text-2xl font-semibold text-ink">{skipped}</p>
            <p className="text-xs text-ink-faint">{STR.session.summarySkipped}</p>
          </div>
          <div className="rounded-md border border-border bg-surface-2/60 px-4 py-3">
            <p className="tabular text-2xl font-semibold text-ink">{total}</p>
            <p className="text-xs text-ink-faint">{STR.session.summaryPositions}</p>
          </div>
        </div>

        {isLoading ? (
          <p className="text-sm text-ink-muted">{STR.common.loading}</p>
        ) : rows.length === 0 ? null : (
          <ul className="flex flex-col gap-2">
            {rows.map((row) => (
              <ReviewSummaryRowItem
                key={row.position.id}
                row={row}
                pending={favourite.pendingId === row.position.id}
                onToggleFavourite={() => favourite.toggle(row.position.id)}
              />
            ))}
          </ul>
        )}

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" type="button" onClick={onBackToList}>
            {STR.review.toList}
          </Button>
          <Link href={ROUTES.home} className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
            {STR.review.backHome}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}


function ReviewBody() {
  const { user } = useAuth();
  const tier = useTier();
  const flow = useSessionFlow();
  const userId = user?.id;
  const isFree = tier === 'FREE';

  if (user && isFree) return <ReviewLiteGate />;

  if (flow.phase === 'picking') {
    return <ReviewListPanel userId={userId} onStart={() => void flow.startReview()} />;
  }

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

  if (flow.phase === 'summary' && flow.session && flow.summary) {
    return (
      <ReviewSummaryPanel
        userId={userId}
        positionIds={flow.session.positionIds}
        solved={flow.summary.solved}
        skipped={flow.summary.skipped}
        total={flow.summary.total}
        onBackToList={flow.backHome}
      />
    );
  }

  return null;
}


export function ReviewPage() {
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <ReviewHeader />
      <ReviewBody />
    </div>
  );
}
