import {
  SkeletonFigure,
  SkeletonStatus,
  SkeletonText,
  SkeletonTiles,
} from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


export function PuzzlesSkeleton() {
  return (
    <SkeletonStatus>
      <Card>
        <CardHeader>
          <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
          <SkeletonText textClass="text-[13px]" className="w-80 max-w-full" />
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-5">
            
            <Card className="max-w-lg">
              <CardContent className="flex flex-col gap-1 pt-5">
                <SkeletonFigure size="lg" />
                <SkeletonText textClass="text-sm" className="w-40" />
              </CardContent>
            </Card>

            
            <nav className="flex flex-col gap-2">
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
                {Array.from({ length: 2 }, (_, index) => (
                  <li key={index} className="min-w-0">
                    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-1)]">
                      
                      <div
                        aria-hidden="true"
                        className="h-14 w-full border-b border-border bg-surface-2"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3.5">
                        <SkeletonText textClass="text-[15px] leading-tight" className="w-4/5" />
                        <SkeletonText textClass="figure text-[13px]" className="w-24" />
                        <div className="flex min-w-0 items-center justify-between gap-2">
                          <SkeletonText textClass="text-[13px]" className="w-16" />
                          <Skeleton className="size-4 shrink-0 rounded-sm" />
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </nav>

            <SkeletonText textClass="text-sm" className="w-full max-w-[68ch]" />

            
            <section className="flex flex-col gap-3 border-t border-border pt-4">
              <div className="flex flex-col gap-1">
                <SkeletonText textClass="text-[15px] leading-tight" className="w-32" />
                <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
              </div>
              <Skeleton className="h-9 w-full max-w-md rounded-md" />
              <SkeletonTiles count={4} />
            </section>
          </div>
        </CardContent>
      </Card>
    </SkeletonStatus>
  );
}
