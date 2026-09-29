import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  SkeletonButton,
  SkeletonMeter,
  SkeletonStatus,
  SkeletonText,
} from '@/components/skeletons';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { COURSE_CARD_TEXT_LINE, COURSE_CARD_TITLE_LINE } from './constants';


export function CourseCardsSkeleton({
  count = COURSE_CARDS_SKELETON_COUNT,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <SkeletonStatus>
      <ul className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="min-w-0">
            
            <Card className="flex h-full flex-col overflow-hidden">
              
              <Skeleton className="aspect-video w-full rounded-none border-b border-border bg-surface-2" />
              <CardHeader>
                
                <div className="flex items-center gap-2">
                  <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
                  <SkeletonText textClass="text-[13px]" className="w-20" />
                </div>
                <div className="mt-2 flex flex-col">
                  <SkeletonText textClass={COURSE_CARD_TITLE_LINE} className="w-3/4" />
                  <SkeletonText textClass={COURSE_CARD_TITLE_LINE} className="w-1/2" />
                </div>
                <div className="flex flex-col">
                  <SkeletonText textClass={COURSE_CARD_TEXT_LINE} className="w-full" />
                  <SkeletonText textClass={COURSE_CARD_TEXT_LINE} className="w-2/3" />
                </div>
              </CardHeader>
              <CardContent className="mt-auto flex flex-col gap-3">
                
                <SkeletonText textClass="text-[13px]" className="w-40" />
                <div className="flex flex-col gap-1.5">
                  <SkeletonText textClass="text-[13px]" className="w-24" />
                  <SkeletonMeter />
                </div>
                <SkeletonButton className="w-full" />
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </SkeletonStatus>
  );
}


export const COURSE_CARDS_SKELETON_COUNT = 3;
