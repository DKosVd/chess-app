import {
  SkeletonButton,
  SkeletonStatus,
  SkeletonText,
  SkeletonVideo,
} from '@/components/skeletons';
import { Skeleton } from '@/components/ui/skeleton';


export function CourseSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-5">
      
      <Skeleton className="h-8 w-40 rounded-md" />

      
      <div className="flex max-w-4xl flex-col gap-3">
        <div className="flex flex-col gap-1">
          <SkeletonText
            textClass="text-[26px] leading-tight tracking-[-0.02em]"
            className="w-64 max-w-full"
          />
          <SkeletonText textClass="text-sm" className="w-80 max-w-full" />
        </div>
        
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
          <SkeletonText textClass="text-[13px]" className="w-24" />
          <SkeletonText textClass="text-[13px]" className="w-20" />
        </div>
        
        <div className="flex w-full max-w-md flex-col gap-2">
          <SkeletonText textClass="text-[13px]" className="w-32" />
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      </div>

      
      <section className="flex w-full max-w-2xl flex-col gap-2">
        <SkeletonText textClass="text-[13px] font-medium" className="w-28" />
        <SkeletonVideo />
      </section>

      
      <div className="flex max-w-4xl flex-col gap-4">
        <section className="flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <SkeletonText textClass="text-[15px] font-semibold" className="w-40" />
            <SkeletonText textClass="text-sm" className="w-64 max-w-full" />
          </div>
          <VideoBlock />
          <ul className="flex flex-col gap-2">
            {Array.from({ length: 3 }, (_, index) => (
              <li
                key={index}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2.5"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <SkeletonText textClass="text-sm font-medium" className="w-40" />
                  <SkeletonText textClass="text-[13px]" className="w-56" />
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <SkeletonButton />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SkeletonStatus>
  );
}


function VideoBlock() {
  return (
    <section className="flex w-full max-w-2xl flex-col gap-2">
      <SkeletonText textClass="text-[13px] font-medium" className="w-28" />
      <SkeletonVideo />
    </section>
  );
}
