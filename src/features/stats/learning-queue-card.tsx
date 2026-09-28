import { Link } from 'wouter';
import type { LearningQueueItem } from '@/api/progress';
import { SkeletonRows, SkeletonStatus } from '@/components/skeletons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { reviewPositionHref } from '@/features/review/constants';
import { ReviewBadgeChip } from '@/features/review/review-badge-chip';
import { pluralForm } from '@/lib/plural';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { QUEUE_PREVIEW } from './constants';
import { shortDate } from './stats-utils';
import { useLearningQueue, type LearningQueueRow } from './use-learning-queue';




function struggleText(item: LearningQueueItem): string {
  const parts = [
    item.failures > 0 ? `${item.failures} ${pluralForm(item.failures, STR.stats.queueErrors)}` : '',
    item.hintsUsed > 0
      ? `${item.hintsUsed} ${pluralForm(item.hintsUsed, STR.stats.queueHints)}`
      : '',
  ];
  return parts.filter(Boolean).join(' · ');
}


function QueueRow({ row, index }: { row: LearningQueueRow; index: number }) {
  const { item, badge } = row;
  const struggle = struggleText(item);
  const waiting =
    !item.playNow && item.nextReviewAt
      ? `${STR.review.waitingUntil} ${shortDate(item.nextReviewAt)}`
      : null;
  
  
  const labelId = `queue-label-${item.positionId}`;

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
      <span className="flex min-w-0 flex-col gap-1">
        <span id={labelId} className="text-sm font-medium text-ink">
          {STR.stats.queuePosition} {index + 1}
        </span>
        {struggle || waiting ? (
          <span className="text-xs text-ink-2">
            {[struggle, waiting].filter(Boolean).join(' · ')}
          </span>
        ) : null}
      </span>
      <span className="flex items-center gap-3">
        <ReviewBadgeChip badge={badge} />
        <Link
          href={reviewPositionHref(item.positionId)}
          aria-labelledby={labelId}
          className="text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          {STR.stats.queueOpen}
        </Link>
      </span>
    </li>
  );
}


function LearningQueueHeader() {
  return (
    <CardHeader className="flex-row items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <CardTitle>{STR.stats.queueTitle}</CardTitle>
        <CardDescription>{STR.stats.queueHint}</CardDescription>
      </div>
      <Link
        href={ROUTES.review}
        className="shrink-0 text-sm font-medium text-accent underline-offset-4 hover:underline"
      >
        {STR.review.title}
      </Link>
    </CardHeader>
  );
}


function LearningQueueBody({ userId }: { userId?: string }) {
  const { playNowCount, waitingCount, preview, total, isLoading, isError } =
    useLearningQueue(userId);

  if (isLoading) {
    return (
      <CardContent>
        <SkeletonStatus>
          <SkeletonRows rows={3} />
        </SkeletonStatus>
      </CardContent>
    );
  }

  if (isError) {
    return (
      <CardContent>
        <p role="alert" className="text-sm text-miss">
          {STR.stats.errorLoad}
        </p>
      </CardContent>
    );
  }

  if (total === 0) {
    return (
      <CardContent>
        <p className="text-sm text-ink-2">{STR.stats.queueEmpty}</p>
      </CardContent>
    );
  }

  return (
    <CardContent className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Figure value={playNowCount} label={STR.stats.queuePlayNow} tone="accent" />
        <Figure value={waitingCount} label={STR.stats.queueWaiting} />
      </div>
      <ul className="flex flex-col gap-2">
        {preview.map((row, index) => (
          <QueueRow key={row.item.positionId} row={row} index={index} />
        ))}
      </ul>
      {total > QUEUE_PREVIEW ? <p className="text-xs text-ink-2">{STR.stats.queueMore}</p> : null}
    </CardContent>
  );
}


export function LearningQueueCard({ userId }: { userId?: string }) {
  return (
    <Card>
      <LearningQueueHeader />
      <LearningQueueBody userId={userId} />
    </Card>
  );
}
