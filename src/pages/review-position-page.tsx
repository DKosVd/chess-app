import { Link, useRoute } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import { useAuth } from '@/features/auth/use-auth';
import { ReviewLiteGate } from '@/features/review/review-lite-gate';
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


function SolvePanel() {
  return (
    <Card className="max-w-xl">
      <CardContent className="flex flex-col items-start gap-2 pt-6">
        <Button type="button" size="lg" disabled>
          {STR.review.solve}
        </Button>
        <p className="text-xs text-ink-faint">{STR.review.solveSoon}</p>
      </CardContent>
    </Card>
  );
}


function ReviewPositionBody({ positionId }: { positionId: string }) {
  const { user } = useAuth();
  const { data: position, isLoading, isError, refetch } = usePosition(positionId);

  
  if (user && user.tier === 'FREE') return <ReviewLiteGate />;

  
  if (isError && !position) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="alert" className="text-sm text-danger">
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
      <div className="flex flex-col gap-1">
        <p className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
          {position.topic} · {position.category}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{position.questionTitle}</h1>
        {position.questionDescription && (
          <p className="mt-1 text-sm text-ink-muted">{position.questionDescription}</p>
        )}
      </div>
      <SolvePanel />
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
