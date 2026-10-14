import { Link, useLocation, useRoute } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { AreaLoader } from '@/components/ui/loader';
import { ReviewTaskPlayer } from '@/features/review/components/review-task-player';
import { usePosition } from '@/features/session/hooks/use-position';
import { positionMeta } from '@/features/session/utils/position-meta';
import { cn } from '@/lib/cn';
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
  const { data: position, isLoading, isError, refetch } = usePosition(positionId);

  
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

  if (isLoading || !position) return <AreaLoader />;

  return (
    <ReviewTaskPlayer
      key={position.id}
      position={position}
      
      exit={{
        label: STR.review.toList,
        onExit: () => navigate(ROUTES.review),
      }}
      
      mediaRefresh={() => void refetch()}
      
      header={
        <PageHeader
          compact
          title={position.questionTitle}
          description={position.questionDescription ?? undefined}
          
          meta={[
            positionMeta(position),
            position.editorialRating > 0
              ? `${STR.review.ratingLabel}: ${position.editorialRating}`
              : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        />
      }
    />
  );
}


export function ReviewPositionPage() {
  const [match, params] = useRoute(ROUTES.reviewPosition);
  const positionId = match ? params?.positionId : undefined;

  return (
    <div className="flex flex-col gap-6">
      {positionId ? <ReviewPositionBody positionId={positionId} /> : null}
    </div>
  );
}
