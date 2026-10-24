import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { GameReviewHistoryBody } from '@/features/game-review/components/history-list';
import { reviewAnalysisHref } from '@/features/game-review/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';



function GameReviewHeader() {
  return (
    <PageHeader
      title={STR.gameReview.historyTitle}
      description={STR.gameReview.historyLead}
      actions={
        <Link
          href={reviewAnalysisHref()}
          className={cn(buttonVariants({ size: 'sm' }), 'self-start')}
        >
          {STR.gameReview.historyStart}
        </Link>
      }
    />
  );
}

export function GameReviewPage() {
  return (
    <div className="flex flex-col gap-5">
      <GameReviewHeader />
      <GameReviewHistoryBody />
    </div>
  );
}
