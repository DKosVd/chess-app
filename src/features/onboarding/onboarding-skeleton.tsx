import { SkeletonButton, SkeletonStatus, SkeletonText } from '@/components/skeletons';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


export function OnboardingSkeleton() {
  return (
    <SkeletonStatus className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-6 sm:py-10">
      
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <section className="flex max-w-xl flex-col gap-2">
          <SkeletonText
            textClass="text-[26px] leading-tight tracking-[-0.02em]"
            className="w-64 max-w-full"
          />
          <SkeletonText textClass="text-sm" className="w-80 max-w-full" />
        </section>
        <Skeleton className="h-8 w-28 shrink-0 rounded-md" />
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          <form className="flex flex-col gap-7">
            
            <section className="flex flex-col gap-3">
              <SkeletonText textClass="text-sm font-medium" className="w-32" />
              <SkeletonText textClass="text-sm" className="w-64 max-w-full" />
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <SkeletonText textClass="text-sm font-medium" className="w-28" />
                  <Skeleton className="h-10 w-full max-w-44 rounded-md" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <SkeletonText textClass="text-sm font-medium" className="w-32" />
                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: 3 }, (_, index) => (
                      <Skeleton key={index} className="min-h-11 w-32 rounded-md" />
                    ))}
                  </div>
                </div>
              </div>
            </section>

            
            {Array.from({ length: 2 }, (_, index) => (
              <section key={index} className="flex flex-col gap-2.5">
                <SkeletonText textClass="text-sm font-medium" className="w-36" />
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 3 }, (_, chip) => (
                    <Skeleton key={chip} className="min-h-11 w-28 rounded-md" />
                  ))}
                </div>
              </section>
            ))}

            
            <section className="flex flex-col gap-2.5">
              <SkeletonText textClass="text-sm font-medium" className="w-40" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Array.from({ length: 2 }, (_, index) => (
                  <div key={index} className="flex flex-col gap-1.5">
                    <SkeletonText textClass="text-sm font-medium" className="w-24" />
                    <Skeleton className="h-10 w-full rounded-md" />
                  </div>
                ))}
              </div>
            </section>

            <SkeletonButton size="lg" className="w-full sm:w-auto" />
          </form>
        </CardContent>
      </Card>
    </SkeletonStatus>
  );
}
