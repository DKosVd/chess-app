import { Link, useLocation, useRoute } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { AreaLoader } from '@/components/ui/loader';
import { DrillSingle } from '@/features/drills/components/drill-single-runner';
import { useDrillItem } from '@/features/drills/hooks/use-drill-item';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function ReviewDrillHeader() {
  return (
    <Link
      href={ROUTES.review}
      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
    >
      ← {STR.review.toList}
    </Link>
  );
}


function ReviewDrillBody({ drillItemId }: { drillItemId: string }) {
  const [, navigate] = useLocation();
  const { data: item, isLoading, isError, refetch } = useDrillItem(drillItemId);

  
  if (isError && !item) {
    return (
      <div className="flex flex-col items-start gap-4">
        <ReviewDrillHeader />
        <p role="alert" className="text-sm text-miss-text">
          {STR.review.repeatDrillError}
        </p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (isLoading || !item) return <AreaLoader />;

  return (
    <DrillSingle
      key={item.id}
      item={item}
      
      onNext={() => navigate(ROUTES.review)}
      exit={{
        label: STR.review.toList,
        onExit: () => navigate(ROUTES.review),
      }}
      
      header={
        <PageHeader
          compact
          title={STR.drills.kinds[item.kind]}
          description={STR.review.repeatDrillLead}
        />
      }
    />
  );
}


export function ReviewDrillPage() {
  const [match, params] = useRoute(ROUTES.reviewDrill);
  const drillItemId = match ? params?.drillItemId : undefined;

  return (
    <div className="flex flex-col gap-6">
      {drillItemId ? <ReviewDrillBody drillItemId={drillItemId} /> : null}
    </div>
  );
}
