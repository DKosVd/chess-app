import { Link, useLocation } from 'wouter';
import { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { LoadingArea, Loader } from '@/components/ui/loader';
import { Pager } from '@/components/ui/pager';
import { Select } from '@/components/ui/select';
import { AreaLoader } from '@/components/ui/loader';
import type { ReviewItem, ReviewKind } from '@/api/review';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { formatRating } from '@/lib/rating-delta';
import { useAccess } from '@/features/access/hooks/use-access';
import { PaidPlaceholder } from '@/features/access/components/paid-placeholder';
import { ReviewHeader } from '@/features/review/components/review-header';
import { FavouriteButton } from '@/features/review/components/review-favourite';
import { useReviewStart } from '@/features/session/hooks/use-review-start';
import {
  REVIEW_DEFAULT_FILTER,
  REVIEW_FILTERS,
  REVIEW_KIND_OPTIONS,
  reviewProgressHref,
  reviewRowTarget,
} from '@/features/review/constants';
import { CHIP_CLASS, ReviewStatusChips } from '@/features/review/components/review-badge-chip';
import { reviewChips } from '@/features/review/utils/review-badge';
import { useReviewPanel, type ReviewPanelState } from '@/features/review/hooks/use-review';
import { boardPreviewUrl } from '@/lib/board-preview';
import { cn } from '@/lib/cn';
import { longDate } from '@/lib/format-date';
import { STR } from '@/ui/strings';




const REVIEW_PREVIEW_PX = 240;


function reviewDateLabel(row: ReviewItem): string | null {
  const iso = (row.nextReviewAt ?? row.masteredAt)?.slice(0, 10);
  if (!iso) return null;
  const date = longDate(iso, STR.date.months);
  return row.nextReviewAt ? `${STR.review.dueOn} ${date}` : `${STR.review.masteredOn} ${date}`;
}





function ReviewBoardThumb({ svg, fen }: { svg?: string; fen: string }) {
  const src = boardPreviewUrl(svg, fen, REVIEW_PREVIEW_PX);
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
            {STR.review.ratingLabel}: {formatRating(item.editorialRating)}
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
            labelHidden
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
        
        <div className="relative">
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
          
          {panel.isFetching ? (
            <div className="absolute inset-0 z-10 rounded-md bg-bg/70 backdrop-blur-[2px]">
              <div className="sticky top-[45vh] flex justify-center">
                <Loader label={STR.review.updating} />
              </div>
            </div>
          ) : null}
        </div>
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
  starting,
  startError,
  onStart,
}: {
  userId: string | undefined;
  
  starting: boolean;
  startError: string | null;
  onStart: () => void;
}) {
  const panel = useReviewPanel(userId);
  return (
    <div className="flex flex-col gap-6">
      <ReviewHeader />
      
      {startError ? (
        <p role="alert" className="text-sm text-miss-text">
          {startError}
        </p>
      ) : null}
      
      <Button
        type="button"
        size="lg"
        className="self-start"
        
        disabled={starting || panel.isLoading || panel.readyCount === 0}
        onClick={onStart}
      >
        {STR.review.startReview} ({panel.readyCount})
      </Button>
      <ReviewPanelBody panel={panel} />
    </div>
  );
}



function ReviewFlow() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { start, starting, error } = useReviewStart();

  return (
    <ReviewPicking
      userId={user?.id}
      starting={starting}
      startError={error}
      
      onStart={() => {
        void start().then((sessionId) => {
          if (sessionId) navigate(reviewProgressHref(sessionId));
        });
      }}
    />
  );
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
