import { Link, useLocation, useSearch } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { AreaLoader } from '@/components/ui/loader';
import { useAccess } from '@/features/access/hooks/use-access';
import { PaidPlaceholder } from '@/features/access/components/paid-placeholder';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ReviewHeader } from '@/features/review/components/review-header';
import { ReviewSummaryPanel } from '@/features/review/components/review-summary';
import { reviewSessionOf } from '@/features/review/constants';
import { PositionPlayer } from '@/features/session/components/position-player';
import { BoardEnginePanel } from '@/features/analysis/components/board-engine';
import { useReviewRun } from '@/features/session/hooks/use-review-run';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function ReviewProgressMissing() {
  return (
    <div className="flex flex-col gap-6">
      <ReviewHeader />
      <p className="text-sm text-ink-2">{STR.review.progressMissing}</p>
      <Link
        href={ROUTES.review}
        className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'self-start')}
      >
        {STR.review.toList}
      </Link>
    </div>
  );
}


function ReviewProgressBody() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const sessionId = reviewSessionOf(search);
  const run = useReviewRun(sessionId);

  if (run.status === 'loading') return <AreaLoader />;
  if (!sessionId || run.status === 'missing') return <ReviewProgressMissing />;

  
  
  if (run.queue.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <ReviewHeader />
        <p className="text-sm text-ink-2">{STR.review.empty}</p>
      </div>
    );
  }

  if (run.summary) {
    return (
      <div className="flex flex-col gap-6">
        <ReviewHeader />
        <ReviewSummaryPanel
          userId={user?.id}
          positionIds={run.queue}
          solved={run.summary.solved}
          unresolved={run.summary.unresolved}
          total={run.summary.total}
          onBackToList={() => navigate(ROUTES.review)}
        />
      </div>
    );
  }

  return (
    <PositionPlayer
      key={`${sessionId}-${run.index}`}
      positionId={run.queue[run.index] as string}
      index={run.index}
      total={run.total}
      
      pageMeta={<ReviewHeader compact />}
      onAttempt={run.onAttempt}
      
      allowSkip={false}
      
      revealSkip={false}
      
      submitOnSolve="immediate"
      onRevealSolved={run.onRevealSolved}
      
      freeHints={1}
      
      warnAlternatives
      send={{
        status: run.sending ? 'sending' : run.sendError ? 'failed' : 'idle',
        sending: STR.review.sending,
        error: run.sendError,
        onRetry: run.retry,
      }}
      onNext={run.advance}
      
      enginePanel={({ fen, turn, onArrows }) => (
        <BoardEnginePanel fen={fen} turn={turn} onArrows={onArrows} />
      )}
      
      exit={{
        label: STR.review.exit,
        onExit: () => {
          run.leave();
          navigate(ROUTES.review);
        },
      }}
      
      moves="nav"
      wholeLineWhenSolved
    />
  );
}


export function ReviewProgressPage() {
  const { status, canAccess } = useAccess();

  if (status !== 'ready') return <AreaLoader />;

  if (!canAccess('review')) {
    return (
      <div className="flex flex-col gap-6">
        <ReviewHeader />
        <PaidPlaceholder />
      </div>
    );
  }

  return <ReviewProgressBody />;
}
