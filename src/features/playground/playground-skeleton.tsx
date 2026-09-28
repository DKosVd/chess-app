import {
  SkeletonButton,
  SkeletonPageHeader,
  SkeletonStatus,
  SkeletonText,
} from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


export function PlaygroundSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6">
      <SkeletonPageHeader />
      <Card>
        <CardHeader>
          <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-3">
            {Array.from({ length: 5 }, (_, index) => (
              <li key={index}>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-border bg-surface-2 px-4 py-3">
                  <Skeleton className="size-20 shrink-0 rounded-full" />
                  <div className="flex min-w-48 flex-1 flex-col gap-1">
                    <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
                    <SkeletonText textClass="text-[13px]" className="max-w-[52ch] w-full" />
                  </div>
                  <SkeletonButton size="sm" className="w-28 shrink-0" />
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </SkeletonStatus>
  );
}
