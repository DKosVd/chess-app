import { Heart } from 'lucide-react';
import { Link } from 'wouter';
import { memo } from 'react';
import {
  SkeletonIconButton,
  SkeletonPositionTiles,
  SkeletonStatus,
  SkeletonText,
} from '@/components/skeletons';
import { LIST_ROW } from '@/components/ui/list-row';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { Pager } from '@/components/ui/pager';
import { PageHeader } from '@/components/ui/page-header';
import { BoardSkeleton } from '@/features/board/board-skeleton';
import type { ReviewItem, ReviewKind, ReviewStatus } from '@/api/review';
import { useAuth } from '@/features/auth/use-auth';
import { PositionPlayer } from '@/features/session/position-player';
import { useSessionFlow } from '@/features/session/use-session-flow';
import { AnalyzeButton } from '@/features/analysis/open-in-analysis';
import {
  REVIEW_DEFAULT_FILTER,
  REVIEW_FILTERS,
  REVIEW_KIND_OPTIONS,
  reviewRowTarget,
} from '@/features/review/constants';
import { ReviewBadgeChip } from '@/features/review/review-badge-chip';
import { reviewBadge } from '@/features/review/review-badge';
import { useReviewFavorite, useReviewPanel } from '@/features/review/use-review';
import { useReviewSummary, type ReviewSummaryRow } from '@/features/review/use-review-summary';
import { cn } from '@/lib/cn';
import { svgDataUrl } from '@/lib/svg';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




const REVIEW_PREVIEW_PX = 240;


const STATUS_TONE: Record<ReviewStatus, string> = {
  NONE: 'border-border bg-surface-2 text-ink-2',
  DUE: 'border-hint/40 bg-hint/10 text-hint',
  LEARNING: 'border-info/30 bg-info/10 text-info',
  MASTERED: 'border-good/40 bg-good/10 text-good',
};


function reviewDate(row: ReviewItem): string | null {
  return (row.nextReviewAt ?? row.masteredAt)?.slice(0, 10) ?? null;
}


function FavouriteButton({
  active,
  pending,
  onToggle,
  className,
}: {
  active: boolean;
  pending: boolean;
  onToggle: () => void;
  
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? STR.review.favouriteOn : STR.review.favouriteOff}
      disabled={pending}
      onClick={onToggle}
      className={cn(
        'grid size-8 place-items-center rounded-md border transition-colors',
        active
          ? 'border-live/40 bg-live/10 text-live'
          : 'border-border bg-surface text-ink-3 hover:bg-surface-2 hover:text-ink',
        pending && 'cursor-wait opacity-60',
        className,
      )}
    >
      <Heart aria-hidden="true" className={cn('size-4', active && 'fill-current')} />
    </button>
  );
}


function ReviewHeader({ compact = false }: { compact?: boolean }) {
  return <PageHeader compact={compact} title={STR.review.title} description={STR.review.lead} />;
}


function ReviewBoardThumb({ svg, topic }: { svg?: string; topic: string }) {
  const src = svgDataUrl(svg);
  if (!src) return null;
  return (
    <img
      src={src}
      alt={`${STR.review.boardPreview}: ${topic}`}
      width={REVIEW_PREVIEW_PX}
      height={REVIEW_PREVIEW_PX}
      loading="lazy"
      className="block h-auto w-full bg-surface-2"
    />
  );
}


const CHIP_CLASS = 'rounded-md border px-2 py-0.5 text-xs font-medium';


function rowKey(item: ReviewItem): string {
  return item.positionId ?? item.drillItemId ?? item.questionTitle;
}


const ReviewPositionCard = memo(function ReviewPositionCard({
  item,
  pending,
  onToggleFavourite,
}: {
  item: ReviewItem;
  pending: boolean;
  
  onToggleFavourite: (positionId: string) => void;
}) {
  const date = reviewDate(item);
  const badge = reviewBadge(item);
  const waiting = badge === 'WAITING' && date !== null;
  const target = reviewRowTarget(item);
  const positionId = item.positionId;

  const body = (
    <>
      <ReviewBoardThumb svg={item.boardSvg} topic={item.topic} />
      
      <div className="flex min-w-0 flex-col gap-2 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <ReviewBadgeChip badge={badge} />
          <span className={cn(CHIP_CLASS, STATUS_TONE[item.reviewStatus])}>
            {STR.review.status[item.reviewStatus]}
          </span>
          {item.drillKind ? (
            <span className={cn(CHIP_CLASS, 'border-border bg-surface-2 text-ink-2')}>
              {STR.drills.kinds[item.drillKind]}
            </span>
          ) : null}
        </div>
        <CardTitle className="line-clamp-2">{item.topic}</CardTitle>
        <CardDescription className="text-ink-3">
          
          {[item.category, waiting ? `${STR.review.waitingUntil} ${date}` : date]
            .filter(Boolean)
            .join(' · ')}
        </CardDescription>
      </div>
    </>
  );

  return (
    <li className="min-w-0">
      <Card className="relative overflow-hidden border-border transition-colors hover:border-border-strong hover:bg-surface-2">
        {target ? (
          <Link
            href={target.href}
            aria-label={`${target.label}: ${item.topic}`}
            className="block focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset focus-visible:outline-none"
          >
            {body}
          </Link>
        ) : (
          body
        )}
        {positionId ? (
          <FavouriteButton
            active={item.savedByUser}
            pending={pending}
            onToggle={() => onToggleFavourite(positionId)}
            className="absolute top-2 right-2 shadow-[var(--shadow-1)]"
          />
        ) : null}
      </Card>
    </li>
  );
});


function ReviewPanelBody({ userId, onStart }: { userId: string | undefined; onStart: () => void }) {
  const panel = useReviewPanel(userId);

  return (
    <div className="flex flex-col gap-5">
      <div
        role="group"
        aria-label={STR.review.filtersLabel}
        data-shape="chips"
        className="flex flex-wrap gap-2"
      >
        {REVIEW_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={panel.filter === filter}
            onClick={() => panel.setFilter(filter)}
            className={cn(
              
              'inline-flex min-h-11 items-center rounded-md border px-3.5 text-sm font-medium transition-colors',
              panel.filter === filter
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border-strong bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink',
            )}
          >
            {STR.review.filters[filter]}
          </button>
        ))}
      </div>

      
      {panel.kindAvailable ? (
        <label className="flex w-fit items-center gap-2 text-sm text-ink-2">
          {STR.review.kindLabel}
          <select
            value={panel.kind ?? ''}
            onChange={(event) => panel.setKind((event.target.value || null) as ReviewKind | null)}
            className="rounded-md border border-border-strong bg-surface px-2 py-1.5 text-sm text-ink focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <option value="">{STR.review.kindAll}</option>
            {REVIEW_KIND_OPTIONS.map((kind) => (
              <option key={kind} value={kind}>
                {STR.review.kinds[kind]}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {panel.isLoading ? (
        <SkeletonStatus>
          <SkeletonPositionTiles action />
        </SkeletonStatus>
      ) : panel.isError ? (
        
        <div className="flex flex-col items-start gap-2">
          <p role="alert" className="text-sm text-miss">
            {STR.review.errorLoad}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => panel.refetch()}>
            {STR.common.retry}
          </Button>
        </div>
      ) : panel.rows.length === 0 ? (
        
        panel.filter === REVIEW_DEFAULT_FILTER ? (
          <p className="text-sm text-ink-2">{STR.review.empty}</p>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <p className="text-sm text-ink-2">{STR.review.emptyFiltered}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => panel.setFilter(REVIEW_DEFAULT_FILTER)}
            >
              {STR.review.resetFilter}
            </Button>
          </div>
        )
      ) : (
        
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
          {panel.rows.map((item) => (
            <ReviewPositionCard
              key={rowKey(item)}
              item={item}
              pending={item.positionId !== null && panel.favouritePendingId === item.positionId}
              onToggleFavourite={panel.toggleFavourite}
            />
          ))}
        </ul>
      )}

      
      {!panel.isLoading && !panel.isError ? (
        <Pager
          page={panel.page}
          totalPages={panel.totalPages}
          onPrev={() => panel.setPage(panel.page - 1)}
          onNext={() => panel.setPage(panel.page + 1)}
        />
      ) : null}

      <div className="flex items-center gap-3 border-t border-border pt-4">
        <Button
          type="button"
          disabled={panel.isLoading || panel.playNowCount === 0}
          onClick={onStart}
        >
          {STR.review.startReview} ({panel.playNowCount})
        </Button>
        <p className="text-xs text-ink-3">{STR.review.dueBadge}</p>
      </div>
    </div>
  );
}


function ReviewListPanel({ userId, onStart }: { userId: string | undefined; onStart: () => void }) {
  return (
    
    <Card className="w-full">
      <CardContent className="pt-5">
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
    <li className={LIST_ROW}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="truncate text-sm font-medium text-ink">{row.position.topic}</p>
        
        {row.position.subtopic ? (
          <p className="truncate text-xs text-ink-3">{row.position.subtopic}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        
        <AnalyzeButton fen={row.position.fen} />
        <FavouriteButton active={row.saved} pending={pending} onToggle={onToggleFavourite} />
      </div>
    </li>
  );
}


function ReviewRowSkeleton() {
  return (
    <li className={LIST_ROW}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <SkeletonText textClass="text-sm font-medium" className="w-40" />
        <SkeletonText textClass="text-xs" className="w-24" />
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <SkeletonIconButton shape="text" />
        <SkeletonIconButton />
      </div>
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
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <Figure value={solved} label={STR.session.summarySolved} size="lg" tone="good" />
          <Figure value={skipped} label={STR.session.summarySkipped} size="lg" />
          <Figure value={total} label={STR.session.summaryPositions} size="lg" />
        </div>

        {isLoading ? (
          <SkeletonStatus>
            <ul className="flex flex-col gap-2">
              {Array.from({ length: 3 }, (_, index) => (
                <ReviewRowSkeleton key={index} />
              ))}
            </ul>
          </SkeletonStatus>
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
  const flow = useSessionFlow();
  const userId = user?.id;

  if (flow.phase === 'picking') {
    return (
      <div className="flex flex-col gap-6">
        <ReviewHeader />
        
        {flow.startError ? (
          <p role="alert" className="text-sm text-miss">
            {flow.startError}
          </p>
        ) : null}
        <ReviewListPanel userId={userId} onStart={() => void flow.startReview()} />
      </div>
    );
  }

  if (flow.phase === 'starting') return <BoardSkeleton />;

  if (flow.phase === 'running' && flow.session) {
    return (
      <PositionPlayer
        key={`${flow.session.id}-${flow.index}`}
        positionId={flow.session.positionIds[flow.index]}
        index={flow.index}
        total={flow.total}
        
        pageMeta={<ReviewHeader compact />}
        onAttempt={(attempt) => flow.onAttempt(attempt)}
        
        onRevealNext={flow.advance}
        
        exit={{ label: STR.review.exit, onExit: flow.backHome }}
      />
    );
  }

  if (flow.phase === 'summary' && flow.session && flow.summary) {
    return (
      <div className="flex flex-col gap-6">
        <ReviewHeader />
        <ReviewSummaryPanel
          userId={userId}
          positionIds={flow.session.positionIds}
          solved={flow.summary.solved}
          skipped={flow.summary.skipped}
          total={flow.summary.total}
          onBackToList={flow.backHome}
        />
      </div>
    );
  }

  return null;
}


export function ReviewPage() {
  return <ReviewBody />;
}
