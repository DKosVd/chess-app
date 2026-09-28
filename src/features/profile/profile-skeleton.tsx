import {
  SkeletonFigure,
  SkeletonPageHeader,
  SkeletonStatus,
  SkeletonText,
} from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


export function ProfileSkeleton() {
  return (
    <SkeletonStatus className="flex max-w-3xl flex-col gap-5">
      <SkeletonPageHeader />
      <div className="flex flex-col gap-4">
        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-32" />
            <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <SkeletonText textClass="text-[15px] font-semibold" className="w-40" />
              <SkeletonText textClass="text-[13px]" className="w-56 max-w-full" />
            </div>
            <Skeleton className="h-8 w-24 shrink-0 rounded-md" />
          </CardContent>
        </Card>

        
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <SkeletonText textClass="text-[15px] leading-tight" className="w-24" />
              <SkeletonText textClass="text-[13px]" className="w-48 max-w-full" />
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-8 w-32 rounded-md" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <SkeletonText textClass="text-[15px] leading-tight" className="w-32" />
              <SkeletonText textClass="text-[13px]" className="w-48 max-w-full" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32 rounded-md" />
            </CardContent>
          </Card>
        </div>

        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-48" />
            <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              <SkeletonFigure />
              <SkeletonFigure />
            </div>
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-44" />
            <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <ul className="flex flex-col gap-2">
              {Array.from({ length: 2 }, (_, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2"
                >
                  <span className="flex flex-col gap-0.5">
                    <SkeletonText textClass="text-sm font-medium" className="w-28" />
                    <SkeletonText textClass="text-xs" className="w-40" />
                  </span>
                  <Skeleton className="h-5 w-9 shrink-0 rounded-full" />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </SkeletonStatus>
  );
}
