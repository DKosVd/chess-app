import { Link, useRoute } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { RouteLoading } from '@/components/route-loading';
import { ReviewTaskPlayer } from '@/features/review/review-task-player';
import { usePosition } from '@/features/session/use-position';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function ReviewPositionHeader() {
  return (
    <div className="flex flex-col gap-3">
      <Link
        href={ROUTES.review}
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
      >
        ← {STR.review.toList}
      </Link>
    </div>
  );
}


function ReviewPositionBody({ positionId }: { positionId: string }) {
  const { data: position, isLoading, isError, refetch } = usePosition(positionId);

  
  if (isError && !position) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="alert" className="text-sm text-miss">
          {STR.review.errorTask}
        </p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (isLoading || !position) return <RouteLoading />;

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {position.questionTitle}
        </h1>
        {position.questionDescription && (
          <p className="max-w-[68ch] text-sm text-ink-2">{position.questionDescription}</p>
        )}
        <p className="figure text-[13px] text-ink-3">
          {position.topic} · {position.category}
        </p>
      </div>
      <ReviewTaskPlayer key={position.id} position={position} />
    </div>
  );
}


export function ReviewPositionPage() {
  const [match, params] = useRoute(ROUTES.reviewPosition);
  const positionId = match ? params?.positionId : undefined;

  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <ReviewPositionHeader />
      {positionId ? <ReviewPositionBody positionId={positionId} /> : null}
    </div>
  );
}
