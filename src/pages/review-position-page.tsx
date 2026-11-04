import { Link, useLocation, useRoute } from 'wouter';
import type { ReactNode } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { AreaLoader } from '@/components/ui/loader';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { BoardEnginePanel } from '@/features/analysis/components/board-engine';
import type { Position } from '@/api/session';
import { PositionBoardBody } from '@/features/session/components/position-player';
import { usePosition } from '@/features/session/hooks/use-position';
import { positionMeta } from '@/features/session/utils/position-meta';
import { ReviewPositionView } from '@/features/review/components/review-position-view';
import { useReviewAccess } from '@/features/review/hooks/use-review-access';
import { useReviewAttempt } from '@/features/review/hooks/use-review-attempt';
import { cn } from '@/lib/cn';
import { formatRating } from '@/lib/rating-delta';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function ReviewPositionHeader() {
  return (
    <Link
      href={ROUTES.review}
      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
    >
      ← {STR.review.toList}
    </Link>
  );
}


function ReviewPositionBody({ positionId }: { positionId: string }) {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { data: position, isLoading, isError, refetch } = usePosition(positionId);
  const access = useReviewAccess(user?.id, positionId);
  const attempt = useReviewAttempt(user?.id, positionId);

  
  if (isError && !position) {
    return (
      <div className="flex flex-col items-start gap-4">
        <ReviewPositionHeader />
        <p role="alert" className="text-sm text-miss-text">
          {STR.review.errorTask}
        </p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  
  
  if (isLoading || !position || access === 'checking') return <AreaLoader />;

  
  
  if (access === 'readonly') {
    return (
      <ReviewPositionView
        position={position}
        header={
          <div className="flex flex-col gap-3">
            <ReviewPositionHeader />
            {taskHeader(position)}
          </div>
        }
      />
    );
  }

  return (
    <PositionBoardBody
      key={position.id}
      position={position}
      onAttempt={attempt.submit}
      
      submitOnSolve="immediate"
      
      freeHints={1}
      
      warnAlternatives
      
      onRevealSolved={(closed) => attempt.submit(closed)}
      
      allowSkip={false}
      revealSkip={false}
      
      moves="nav"
      wholeLineWhenSolved
      
      enginePanel={({ fen, turn, onArrows }) => (
        <BoardEnginePanel fen={fen} turn={turn} onArrows={onArrows} />
      )}
      
      onNext={() => navigate(ROUTES.review)}
      
      send={{
        status: attempt.sending ? 'sending' : attempt.failed ? 'failed' : 'idle',
        sending: STR.review.sending,
        error: attempt.failed ? STR.review.attemptError : null,
        onRetry: attempt.retry,
      }}
      
      exit={{
        label: STR.review.toList,
        onExit: () => navigate(ROUTES.review),
      }}
      
      mediaRefresh={() => void refetch()}
      
      header={taskHeader(position)}
    />
  );
}


function taskHeader(position: Position): ReactNode {
  return (
    <PageHeader
      compact
      title={position.questionTitle}
      description={position.questionDescription ?? undefined}
      
      meta={[
        positionMeta(position),
        position.editorialRating > 0
          ? `${STR.review.ratingLabel}: ${formatRating(position.editorialRating)}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ')}
    />
  );
}


export function ReviewPositionPage() {
  const [match, params] = useRoute(ROUTES.reviewPosition);
  const positionId = match ? params?.positionId : undefined;

  return (
    <div className="flex flex-col gap-6">
      
      {positionId ? <ReviewPositionBody key={positionId} positionId={positionId} /> : null}
    </div>
  );
}
