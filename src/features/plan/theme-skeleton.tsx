import { SkeletonPositionTiles, SkeletonStatus, SkeletonText } from '@/components/skeletons';
import { Skeleton } from '@/components/ui/skeleton';


export function ThemeTasksSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-5">
      
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex flex-col gap-1">
          <SkeletonText
            textClass="text-[26px] leading-tight tracking-[-0.02em]"
            className="w-56 max-w-full"
          />
          <SkeletonText textClass="text-sm" className="w-64 max-w-full" />
        </div>
        <div className="flex items-center gap-3">
          <SkeletonText textClass="text-sm" className="w-24" />
          <Skeleton className="h-10 w-32 rounded-md" />
        </div>
      </div>

      <SkeletonPositionTiles count={3} badge />
    </SkeletonStatus>
  );
}
