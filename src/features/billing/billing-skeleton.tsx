import {
  SkeletonButton,
  SkeletonPageHeader,
  SkeletonStatus,
  SkeletonText,
} from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


export function BillingSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-5">
      <SkeletonPageHeader />
      <div className="flex max-w-3xl flex-col items-start gap-4">
        <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex w-full flex-col gap-3">
            
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-2">
                <SkeletonText textClass="text-[15px] leading-tight" className="w-32" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5">
                <SkeletonText textClass="text-xl font-semibold" className="w-28" />
                <SkeletonText textClass="text-sm" className="w-64 max-w-full" />
                <SkeletonText textClass="figure text-[13px]" className="w-40" />
              </CardContent>
            </Card>
            
            <div className="flex flex-col items-start gap-1.5">
              <SkeletonButton size="default" className="w-40" />
              <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
            </div>
          </div>

          
          <Card className="border-dashed border-border-strong">
            <CardHeader>
              <SkeletonText textClass="text-[15px] leading-tight" className="w-32" />
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2.5">
                {Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Skeleton className="mt-1.5 size-1.5 shrink-0 rounded-full" />
                    <SkeletonText textClass="text-sm" className="w-full" />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </SkeletonStatus>
  );
}
