import { SkeletonButton, SkeletonStatus, SkeletonText } from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


export function DrillsHubSkeleton() {
  return (
    <SkeletonStatus>
      <Card>
        <CardHeader>
          <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
          <SkeletonText textClass="text-[13px]" className="w-80 max-w-full" />
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <li key={index} className="min-w-0">
                <DrillKindCardSkeleton />
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </SkeletonStatus>
  );
}


function DrillKindCardSkeleton() {
  return (
    <Card className="h-full overflow-hidden">
      <div className="flex h-full min-w-0 flex-col gap-3 p-4">
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <SkeletonText textClass="text-[15px] leading-tight" className="w-3/5" />
          <SkeletonText textClass="text-[13px]" className="w-4/5" />
        </span>
        <span className="flex items-center justify-between gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="size-4 shrink-0 rounded-sm" />
        </span>
      </div>
    </Card>
  );
}


export function DrillKindSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6 py-4 sm:py-6">
      <div className="max-w-2xl">
        <SkeletonText
          textClass="text-[26px] leading-tight tracking-[-0.02em]"
          className="w-56 max-w-full"
        />
        <dl className="mt-4 flex flex-col gap-3 text-sm">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex flex-col gap-0.5">
              <dt className="font-medium text-ink">
                <SkeletonText textClass="text-sm font-medium" className="w-32" />
              </dt>
              <dd className="text-ink-2">
                <SkeletonText textClass="text-sm" className="w-80 max-w-full" />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
          <SkeletonText textClass="text-[13px]" className="w-72 max-w-full" />
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          
          <div className="flex flex-col gap-2.5">
            <SkeletonText textClass="text-sm font-medium" className="w-32" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-[2.125rem] w-28 rounded-md" />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <SkeletonText textClass="text-sm font-medium" className="w-40" />
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="flex flex-col gap-2">
                <SkeletonText textClass="text-sm" className="w-36" />
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 3 }, (_, chip) => (
                    <Skeleton key={chip} className="h-[2.125rem] w-28 rounded-md" />
                  ))}
                </div>
                <SkeletonText textClass="text-xs" className="w-64 max-w-full" />
              </div>
            ))}
          </div>
          
          <form className="flex flex-col gap-2.5">
            <SkeletonText textClass="text-sm font-medium" className="w-28" />
            <Skeleton className="h-10 w-full max-w-md rounded-md" />
            <SkeletonText textClass="text-xs" className="w-72 max-w-full" />
          </form>
          
          <div className="flex items-center gap-3">
            <SkeletonButton size="default" />
            <SkeletonText textClass="text-xs" className="w-28" />
          </div>
        </CardContent>
      </Card>
    </SkeletonStatus>
  );
}
