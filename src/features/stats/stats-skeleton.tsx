import {
  SkeletonChart,
  SkeletonChips,
  SkeletonFigures,
  SkeletonPageHeader,
  SkeletonRadar,
  SkeletonStatus,
  SkeletonText,
} from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DIVIDER_ROW, LIST_ROW_WRAP } from '@/components/ui/list-row';


export function StatsPageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6 py-4 sm:py-6">
      <SkeletonPageHeader />
      <div className="flex max-w-4xl flex-col gap-6">
        
        <section className="flex flex-col gap-2">
          <SkeletonText textClass="text-[15px] font-semibold tracking-[-0.01em]" className="w-32" />
          <SkeletonFigures
            count={5}
            className="grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5"
          />
        </section>

        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-48" />
            <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
          </CardHeader>
          <CardContent>
            <SkeletonChart />
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
              <SkeletonText textClass="text-[13px]" className="w-72 max-w-full" />
            </div>
            <SkeletonText textClass="text-sm font-medium" className="w-20 shrink-0" />
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {Array.from({ length: 3 }, (_, index) => (
                <li key={index} className={LIST_ROW_WRAP}>
                  <span className="flex min-w-0 flex-col gap-1">
                    <SkeletonText textClass="text-sm font-medium" className="w-24" />
                    <SkeletonText textClass="text-xs" className="w-32" />
                  </span>
                  <span className="flex items-center gap-3">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <SkeletonText textClass="text-sm font-medium" className="w-28" />
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-44" />
            <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className={DIVIDER_ROW}>
                  <SkeletonText textClass="text-sm" className="w-24" />
                  <span className="flex items-baseline gap-2">
                    <SkeletonText textClass="text-[12px]" className="w-28" />
                    <SkeletonText textClass="figure text-[15px] font-semibold" className="w-10" />
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-48" />
            <SkeletonText textClass="text-[13px]" className="w-72 max-w-full" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <SkeletonRadar />
              <SkeletonChips count={4} />
            </div>
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-44" />
            <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-5">
              <SkeletonChart />
              <SkeletonChart />
            </div>
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
              <SkeletonText textClass="text-[13px]" className="w-56 max-w-full" />
            </div>
            <SkeletonText textClass="text-sm" className="w-24 shrink-0" />
          </CardHeader>
          <CardContent>
            <SkeletonFigures count={4} className="grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4" />
          </CardContent>
        </Card>
      </div>
    </SkeletonStatus>
  );
}
