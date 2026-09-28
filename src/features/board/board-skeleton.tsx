import { SkeletonStatus } from '@/components/skeletons';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { BOARD_CELL, BOARD_GRID, PANEL_CELL, SIDE_CELL } from './board-layout';


export function BoardSkeleton() {
  return (
    <SkeletonStatus>
      <div data-board-skeleton="" className={cn(BOARD_GRID, 'lg:grid-cols-[minmax(0,1fr)_18rem]')}>
        <div className={SIDE_CELL}>
          
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-60 max-w-full" />
          <Skeleton className="h-5 w-28" />
        </div>
        <div className={BOARD_CELL}>
          <Skeleton className="aspect-square w-full rounded-lg" />
        </div>
        <div className={PANEL_CELL}>
          
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-11 w-40" />
        </div>
      </div>
    </SkeletonStatus>
  );
}
