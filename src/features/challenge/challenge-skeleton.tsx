import {
  SkeletonButton,
  SkeletonFigure,
  SkeletonPageHeader,
  SkeletonStatus,
  SkeletonText,
} from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';


export function ChallengeSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6">
      <SkeletonPageHeader />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="w-full">
          <CardContent className="flex flex-col gap-6 pt-5">
            
            <div className="flex flex-wrap items-baseline gap-x-10 gap-y-4">
              <SkeletonFigure size="lg" />
              <SkeletonFigure size="lg" />
            </div>
            
            <div className="flex max-w-[68ch] flex-col gap-2">
              <SkeletonText textClass="text-sm" className="w-full" />
              <SkeletonText textClass="text-sm" className="w-5/6" />
            </div>
            
            <div className="flex flex-col items-start gap-1.5">
              <SkeletonText textClass="text-[13px]" className="w-64" />
              <SkeletonButton size="lg" className="w-44" />
            </div>
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <ol className="flex flex-col gap-1.5">
              {Array.from({ length: 3 }, (_, index) => (
                <li
                  key={index}
                  className="flex flex-col gap-0.5 rounded-md border border-border bg-surface px-3 py-2"
                >
                  <span className="flex min-w-0 items-baseline gap-2">
                    <SkeletonText textClass="figure text-[13px]" className="w-4 shrink-0" />
                    <SkeletonText textClass="text-sm" className="w-32" />
                  </span>
                  <SkeletonText textClass="figure text-[13px]" className="w-3/4" />
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </SkeletonStatus>
  );
}
