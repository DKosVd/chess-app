import { SkeletonStatus, SkeletonText } from '@/components/skeletons';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { BOARD_CELL, BOARD_COLUMN, BOARD_GRID, PANEL_CELL, SIDE_CELL } from './board-layout';
import { NAV_BUTTON, NAV_TRACK } from './game-history';


export function BoardSkeleton() {
  return (
    <SkeletonStatus>
      <div data-board-skeleton="" className={cn(BOARD_GRID, BOARD_COLUMN)}>
        
        <div className={SIDE_CELL}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <SkeletonText
                textClass="text-[17px] leading-tight tracking-[-0.01em]"
                className="w-44 max-w-full"
              />
              <SkeletonText textClass="text-[13px]" className="w-60 max-w-full" />
            </div>
            <Skeleton className="size-8 shrink-0 rounded-md" />
          </div>
          
          <div className="rounded-md border border-border-strong bg-surface-2 px-3 py-2.5">
            <SkeletonText textClass="text-sm font-semibold" className="w-40 max-w-full" />
          </div>
        </div>
        <div className={BOARD_CELL}>
          <Skeleton className="aspect-square w-full rounded-lg ring-1 ring-border-strong" />
        </div>
        <div className={PANEL_CELL}>
          
          <div className={NAV_TRACK}>
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className={NAV_BUTTON} />
            ))}
          </div>
          
          <div className="flex flex-col gap-2">
            <SkeletonText textClass="text-[13px] font-medium" className="w-24" />
            <SkeletonText textClass="text-[13px]" className="w-40" />
          </div>
          
          <Skeleton className="h-8 w-32 rounded-md" />
        </div>
      </div>
    </SkeletonStatus>
  );
}
