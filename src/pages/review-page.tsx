import { Heart } from 'lucide-react';
import { Link } from 'wouter';
import { memo, type ReactNode } from 'react';
import { INNER_ROW } from '@/components/ui/list-row';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { LoadingArea } from '@/components/ui/loader';
import { Pager } from '@/components/ui/pager';
import { PageHeader } from '@/components/ui/page-header';
import { Select } from '@/components/ui/select';
import { AreaLoader } from '@/components/ui/loader';
import type { ReviewItem, ReviewKind } from '@/api/review';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useAccess } from '@/features/access/hooks/use-access';
import { PaidPlaceholder } from '@/features/access/components/paid-placeholder';
import { PositionPlayer } from '@/features/session/components/position-player';
import { useSessionFlow } from '@/features/session/hooks/use-session-flow';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import {
  REVIEW_DEFAULT_FILTER,
  REVIEW_FILTERS,
  REVIEW_KIND_OPTIONS,
  reviewRowTarget,
} from '@/features/review/constants';
import { CHIP_CLASS, ReviewStatusChips } from '@/features/review/components/review-badge-chip';
import { reviewChips } from '@/features/review/utils/review-badge';
import {
  useReviewFavorite,
  useReviewPanel,
  type ReviewPanelState,
} from '@/features/review/hooks/use-review';
import {
  useReviewSummary,
  type ReviewSummaryRow,
} from '@/features/review/hooks/use-review-summary';
import { cn } from '@/lib/cn';
import { fenToBoardSvg } from '@/lib/fen-svg';
import { longDate } from '@/lib/format-date';
import { svgDataUrl } from '@/lib/svg';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




const REVIEW_PREVIEW_PX = 240;


function reviewDateLabel(row: ReviewItem): string | null {
  const iso = (row.nextReviewAt ?? row.masteredAt)?.slice(0, 10);
  if (!iso) return null;
  const date = longDate(iso, STR.date.months);
  return row.nextReviewAt ? `${STR.review.dueOn} ${date}` : `${STR.review.masteredOn} ${date}`;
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
        
        'hit-target grid size-8 place-items-center rounded-md border transition-colors',
        active
          ? 'border-live-edge bg-live-soft text-live-text'
          : 'border-border bg-surface text-ink-3 hover:bg-surface-2 hover:text-ink',
        pending && 'cursor-wait opacity-60',
        className,
      )}
    >
      <Heart aria-hidden="true" className={cn('size-4', active && 'fill-current')} />
    </button>
  );
}


function ReviewHeader({ compact = false, action }: { compact?: boolean; action?: ReactNode }) {
  return (
    <PageHeader
      compact={compact}
      title={STR.review.title}
      description={STR.review.lead}
      actions={action}
    />
  );
}



function ReviewBoardThumb({ svg, fen }: { svg?: string; fen: string }) {
  const src = svgDataUrl(svg) ?? svgDataUrl(fenToBoardSvg(fen, REVIEW_PREVIEW_PX));
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      width={REVIEW_PREVIEW_PX}
      height={REVIEW_PREVIEW_PX}
      loading="lazy"
      decoding="async"
      className="block h-auto w-full bg-surface-2"
    />
  );
}


function rowKey(item: ReviewItem): string {
  
  return item.positionId ?? item.drillItemId ?? item.fen ?? item.questionTitle;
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
  const date = reviewDateLabel(item);
  const target = reviewRowTarget(item);
  const positionId = item.positionId;

  const body = (
    <>
      
      <ReviewBoardThumb svg={item.boardSvg} fen={item.fen} />
      
      <div className="flex min-w-0 flex-col gap-2 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <ReviewStatusChips chips={reviewChips(item)} />
          {item.drillKind ? (
            <span className={cn(CHIP_CLASS, 'border-border bg-surface-2 text-ink-2')}>
              {STR.drills.kinds[item.drillKind]}
            </span>
          ) : null}
        </div>
        <CardTitle className="line-clamp-2">{item.topic}</CardTitle>
        <CardDescription className="text-ink-3">
          
          {[item.category, date].filter(Boolean).join(' · ')}
        </CardDescription>
        
        {item.editorialRating > 0 ? (
          <p className="figure text-[13px] text-ink-2">
            {STR.review.ratingLabel}: {item.editorialRating}
          </p>
        ) : null}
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
            className="block focus-visible:outline-offset-[-3px]"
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


function ReviewPanelBody({ panel }: { panel: ReviewPanelState }) {
  return (
    <div className="flex flex-col gap-5">
      
      <div
        role="group"
        aria-label={STR.review.filtersLabel}
        data-review-filters
        className="sticky top-[calc(var(--top-bar-h)+1px)] z-20 -mx-4 flex gap-2 overflow-x-auto border-b border-border bg-bg/95 px-4 py-3 backdrop-blur-md sm:-mx-5 sm:flex-wrap sm:overflow-visible sm:px-5 lg:top-0 lg:-mx-6 lg:px-6"
      >
        {REVIEW_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={panel.filter === filter}
            onClick={() => panel.setFilter(filter)}
            className={cn(
              
              'inline-flex min-h-11 shrink-0 items-center rounded-md border px-3.5 text-sm font-medium transition-colors',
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
        <div>
          <Select
            label={STR.review.kindLabel}
            value={panel.kind ?? ''}
            onValueChange={(value) => panel.setKind((value || null) as ReviewKind | null)}
            options={[
              { value: '', label: STR.review.kindAll },
              ...REVIEW_KIND_OPTIONS.map((kind) => ({
                value: kind,
                label: STR.review.kinds[kind],
              })),
            ]}
          />
        </div>
      ) : null}

      {panel.isLoading ? (
        <LoadingArea />
      ) : panel.isError ? (
        
        <div className="flex flex-col items-start gap-2">
          <p role="alert" className="text-sm text-miss-text">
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
        
        <>
          {panel.isFetching ? (
            <p role="status" className="text-[13px] text-ink-2">
              {STR.review.updating}
            </p>
          ) : null}
          <ul
            data-review-grid
            aria-busy={panel.isFetching}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {panel.rows.map((item) => (
              <ReviewPositionCard
                key={rowKey(item)}
                item={item}
                pending={item.positionId !== null && panel.favouritePendingId === item.positionId}
                onToggleFavourite={panel.toggleFavourite}
              />
            ))}
          </ul>
        </>
      )}

      
      {!panel.isLoading && !panel.isError ? (
        <Pager
          page={panel.page}
          totalPages={panel.totalPages}
          onPrev={() => panel.setPage(panel.page - 1)}
          onNext={() => panel.setPage(panel.page + 1)}
        />
      ) : null}
    </div>
  );
}


function ReviewPicking({
  userId,
  startError,
  onStart,
}: {
  userId: string | undefined;
  startError: string | null;
  onStart: () => void;
}) {
  const panel = useReviewPanel(userId);
  return (
    <div className="flex flex-col gap-6">
      <ReviewHeader
        action={
          <Button
            type="button"
            size="lg"
            
            disabled={panel.isLoading || panel.readyCount === 0}
            onClick={onStart}
          >
            {STR.review.startReview} ({panel.readyCount})
          </Button>
        }
      />
      
      {startError ? (
        <p role="alert" className="text-sm text-miss-text">
          {startError}
        </p>
      ) : null}
      <ReviewPanelBody panel={panel} />
    </div>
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
    <li className={INNER_ROW}>
      <div className="flex min-w-0 flex-col gap-0.5">
        
        <p className="truncate text-sm font-medium text-ink" title={row.position.topic}>
          {row.position.topic}
        </p>
        
        {row.position.subtopic ? (
          <p className="truncate text-xs text-ink-3" title={row.position.subtopic}>
            {row.position.subtopic}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        
        <AnalyzeButton fen={row.position.fen} />
        <FavouriteButton active={row.saved} pending={pending} onToggle={onToggleFavourite} />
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
          <LoadingArea />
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


function ReviewFlow() {
  const { user } = useAuth();
  const flow = useSessionFlow();
  const userId = user?.id;

  if (flow.phase === 'picking') {
    return (
      <ReviewPicking
        userId={userId}
        startError={flow.startError}
        onStart={() => void flow.startReview()}
      />
    );
  }

  if (flow.phase === 'starting') return <AreaLoader />;

  if (flow.phase === 'running' && flow.session) {
    
    
    if (flow.queue.length === 0) {
      return (
        <div className="flex flex-col gap-6">
          <ReviewHeader />
          <p className="text-sm text-ink-2">{STR.review.empty}</p>
        </div>
      );
    }

    return (
      <PositionPlayer
        key={`${flow.session.id}-${flow.index}`}
        positionId={flow.queue[flow.index]}
        index={flow.index}
        total={flow.total}
        
        pageMeta={<ReviewHeader compact />}
        onAttempt={(attempt) => flow.onAttempt(attempt)}
        
        allowSkip={false}
        
        
        revealSkip={false}
        
        submitOnSolve="immediate"
        onRevealSolved={flow.onRevealSolved}
        
        freeHints={1}
        send={{
          status: flow.sending ? 'sending' : flow.sendError ? 'failed' : 'idle',
          sending: STR.review.sending,
          error: flow.sendError,
          onRetry: flow.retry,
        }}
        onNext={flow.advance}
        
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
          positionIds={flow.queue}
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


function ReviewLockedBody() {
  return (
    <div className="flex flex-col gap-6">
      <ReviewHeader />
      <PaidPlaceholder />
    </div>
  );
}


function ReviewBody() {
  const { status, canAccess } = useAccess();

  
  
  if (status !== 'ready') return <AreaLoader />;
  
  if (!canAccess('review')) return <ReviewLockedBody />;

  return <ReviewFlow />;
}


export function ReviewPage() {
  return <ReviewBody />;
}
