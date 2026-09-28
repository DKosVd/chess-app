import { useMemo } from 'react';
import { matchRoute, useLocation, useRouter } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import {
  SkeletonButton,
  SkeletonChips,
  SkeletonFigure,
  SkeletonFigures,
  SkeletonMeter,
  SkeletonPageHeader,
  SkeletonPositionTiles,
  SkeletonStatus,
  SkeletonText,
  SkeletonTiles,
} from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { LoginSkeleton, RegisterSkeleton } from '@/features/auth/auth-skeleton';
import { BillingSkeleton } from '@/features/billing/billing-skeleton';
import { BoardSkeleton } from '@/features/board/board-skeleton';
import { ChallengeSkeleton } from '@/features/challenge/challenge-skeleton';
import { DrillKindSkeleton, DrillsHubSkeleton } from '@/features/drills/drills-skeleton';
import { OnboardingSkeleton } from '@/features/onboarding/onboarding-skeleton';
import { PlaygroundSkeleton } from '@/features/playground/playground-skeleton';
import { ProfileSkeleton } from '@/features/profile/profile-skeleton';
import { PuzzlesSkeleton } from '@/features/puzzles/puzzles-skeleton';
import { CourseSkeleton } from '@/features/catalog/course-skeleton';
import { ThemeTasksSkeleton } from '@/features/plan/theme-skeleton';
import { StatsPageSkeleton } from '@/features/stats/stats-skeleton';
import { DEFAULT_SKELETON, skeletonOf, type SkeletonKind } from '@/features/shell/skeletons';




function HomePageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6">
      <SkeletonPageHeader meta />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
                <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
              </div>
              <SkeletonButton className="shrink-0" />
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <SkeletonMeter className="px-2.5" />
              <ul className="flex flex-col gap-0.5">
                {Array.from({ length: 2 }, (_, index) => (
                  <li key={index} className="flex items-center gap-3 px-2.5 py-2">
                    <SkeletonText textClass="text-sm font-medium" className="min-w-0 flex-1" />
                    <SkeletonMeter showValue={false} className="hidden w-24 shrink-0 sm:flex" />
                    <SkeletonText textClass="figure text-[13px]" className="w-10 shrink-0" />
                    <Skeleton className="size-4 shrink-0 rounded-sm" />
                  </li>
                ))}
              </ul>
              <SkeletonText textClass="text-[13px]" className="w-3/5 px-2.5" />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
              <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <SkeletonFigure size="lg" />
              <SkeletonButton />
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
        
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-5">
              <SkeletonFigure size="lg" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border pt-5">
                {Array.from({ length: 4 }, (_, index) => (
                  <SkeletonFigure key={index} />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </SkeletonStatus>
  );
}


function ReviewPageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6">
      <SkeletonPageHeader />
      <Card className="w-full">
        <CardContent className="pt-5">
          <div className="flex flex-col gap-5">
            
            <div data-shape="chips" className="flex flex-wrap gap-2">
              {Array.from({ length: 9 }, (_, index) => (
                <Skeleton key={index} className="min-h-11 w-24 rounded-md" />
              ))}
            </div>
            
            <div className="flex w-fit items-center gap-2">
              <SkeletonText textClass="text-sm" className="w-24" />
              <Skeleton className="h-8 w-32 rounded-md" />
            </div>
            <SkeletonPositionTiles action />
            <div className="flex items-center gap-3 border-t border-border pt-4">
              <SkeletonButton size="default" className="w-48" />
              <SkeletonText textClass="text-xs" className="w-40" />
            </div>
          </div>
        </CardContent>
      </Card>
    </SkeletonStatus>
  );
}


function CatalogPageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6">
      <SkeletonPageHeader />
      
      <div className="flex w-fit flex-wrap gap-1 rounded-lg border border-border bg-surface-2 p-1">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-8 w-24 rounded-md" />
        ))}
      </div>
      <div className="flex flex-col gap-4">
        <div className="max-w-2xl">
          <SkeletonText textClass="text-[15px] font-semibold" className="w-40" />
          <SkeletonText textClass="mt-1 text-sm" className="w-72 max-w-full" />
        </div>
        <SkeletonTiles count={3} />
      </div>
    </SkeletonStatus>
  );
}


function PickPageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6">
      <SkeletonPageHeader />
      <div className="max-w-4xl">
        <Card>
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
            <SkeletonText textClass="text-[13px]" className="w-72 max-w-full" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-5">
              {Array.from({ length: 2 }, (_, index) => (
                <div key={index} className="flex flex-col gap-2">
                  <SkeletonText textClass="text-[13px] font-medium" className="mb-2 w-28" />
                  <SkeletonChips count={index === 0 ? 5 : 3} itemClass="min-h-11 w-24 rounded-md" />
                </div>
              ))}
              <SkeletonButton size="default" className="self-start" />
            </div>
          </CardContent>
        </Card>
      </div>
    </SkeletonStatus>
  );
}


const SHAPES: Record<SkeletonKind, () => React.JSX.Element> = {
  board: BoardSkeleton,
  home: HomePageSkeleton,
  review: ReviewPageSkeleton,
  catalog: CatalogPageSkeleton,
  
  stats: StatsPageSkeleton,
  course: CourseSkeleton,
  theme: ThemeTasksSkeleton,
  pick: PickPageSkeleton,
  challenge: ChallengeSkeleton,
  playground: PlaygroundSkeleton,
  drills: DrillsHubSkeleton,
  drillKind: DrillKindSkeleton,
  puzzles: PuzzlesSkeleton,
  billing: BillingSkeleton,
  profile: ProfileSkeleton,
  login: LoginSkeleton,
  register: RegisterSkeleton,
  onboarding: OnboardingSkeleton,
};


export function RouteSkeleton() {
  const [location] = useLocation();
  const { parser } = useRouter();
  const kind = useMemo(
    () => skeletonOf(APP_ROUTES, (pattern) => matchRoute(parser, pattern, location)[0]),
    [location, parser],
  );
  const Shape = SHAPES[kind] ?? SHAPES[DEFAULT_SKELETON];
  return <Shape />;
}
