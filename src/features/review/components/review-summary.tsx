import { Link } from 'wouter';
import { INNER_ROW } from '@/components/ui/list-row';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { LoadingArea } from '@/components/ui/loader';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { FavouriteButton } from '@/features/review/components/review-favourite';
import { useReviewFavorite } from '@/features/review/hooks/use-review';
import {
  useReviewSummary,
  type ReviewSummaryRow,
} from '@/features/review/hooks/use-review-summary';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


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


export function ReviewSummaryPanel({
  userId,
  positionIds,
  solved,
  unresolved,
  total,
  onBackToList,
}: {
  userId: string | undefined;
  positionIds: string[];
  solved: number;
  unresolved: number;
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
          <Figure value={unresolved} label={STR.session.summaryUnresolved} size="lg" />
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
