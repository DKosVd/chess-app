import { useMemo } from 'react';
import { matchRoute, useLocation, useRouter } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import {
  SkeletonButton,
  SkeletonCard,
  SkeletonChart,
  SkeletonChips,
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
import { DIVIDER_ROW, LIST_ROW_WRAP } from '@/components/ui/list-row';
import { BoardSkeleton } from '@/features/board/board-skeleton';
import { DEFAULT_SKELETON, skeletonOf, type SkeletonKind } from '@/features/shell/skeletons';




function HomePageSkeleton() {
  return (
    <>
      <SkeletonPageHeader />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-6">
          <SkeletonCard lines={1} />
          <SkeletonStatus className="flex flex-col gap-4">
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
          </SkeletonStatus>
        </div>
        <div className="flex flex-col gap-6">
          <SkeletonCard lines={1} />
          <SkeletonFigures count={4} className="grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4" />
        </div>
      </div>
    </>
  );
}


function StatsPageSkeleton() {
  return (
    <>
      <SkeletonPageHeader />
      <section className="flex flex-col gap-2">
        <SkeletonText textClass="text-[15px] font-semibold" className="w-32" />
        <SkeletonStatus>
          <SkeletonFigures
            count={5}
            className="grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5"
          />
        </SkeletonStatus>
      </section>
      <Card>
        <CardHeader>
          <SkeletonText textClass="text-[15px] leading-tight" className="w-48" />
          <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
        </CardHeader>
        <CardContent>
          <SkeletonStatus>
            <SkeletonChart />
          </SkeletonStatus>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
          <SkeletonText textClass="text-[13px]" className="w-72 max-w-full" />
        </CardHeader>
        <CardContent>
          <SkeletonStatus>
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
          </SkeletonStatus>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <SkeletonText textClass="text-[15px] leading-tight" className="w-44" />
        </CardHeader>
        <CardContent>
          <SkeletonStatus>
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
          </SkeletonStatus>
        </CardContent>
      </Card>
    </>
  );
}


function ReviewPageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-5">
      <SkeletonPageHeader />
      <SkeletonChips count={5} />
      <SkeletonPositionTiles />
    </SkeletonStatus>
  );
}


function CatalogPageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-5">
      <SkeletonPageHeader />
      <SkeletonChips count={4} />
      <SkeletonTiles />
    </SkeletonStatus>
  );
}


function ChallengePageSkeleton() {
  return (
    <SkeletonStatus className="flex max-w-3xl flex-col gap-6">
      <SkeletonPageHeader />
      <SkeletonCard lines={2} />
      <SkeletonCard lines={4} />
    </SkeletonStatus>
  );
}


function HubPageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6">
      <SkeletonPageHeader />
      <SkeletonTiles count={4} />
    </SkeletonStatus>
  );
}


function CoursePageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-5">
      <SkeletonText textClass="text-[13px]" className="w-28" />
      <SkeletonPageHeader />
      <SkeletonChips count={3} />
      <ul className="flex flex-col gap-2">
        {Array.from({ length: 4 }, (_, index) => (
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
          <CardContent className="flex flex-col gap-5">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="flex flex-col gap-2.5">
                <SkeletonText textClass="text-sm font-medium" className="w-28" />
                <SkeletonChips count={4} />
              </div>
            ))}
            <SkeletonButton />
          </CardContent>
        </Card>
      </div>
    </SkeletonStatus>
  );
}


function CardsPageSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-6">
      <SkeletonPageHeader />
      <SkeletonCard lines={2} />
      <SkeletonCard lines={2} />
      <SkeletonCard lines={3} />
      <SkeletonCard lines={2} />
    </SkeletonStatus>
  );
}


function FormPageSkeleton() {
  return (
    <SkeletonStatus className="flex max-w-xl flex-col gap-6">
      <SkeletonPageHeader />
      <Card>
        <CardHeader>
          <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="flex flex-col gap-1.5">
              <SkeletonText textClass="text-[13px]" className="w-20" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
          <SkeletonButton className="w-full" />
        </CardContent>
      </Card>
    </SkeletonStatus>
  );
}


const SHAPES: Record<SkeletonKind, () => React.JSX.Element> = {
  board: BoardSkeleton,
  home: HomePageSkeleton,
  stats: StatsPageSkeleton,
  review: ReviewPageSkeleton,
  catalog: CatalogPageSkeleton,
  course: CoursePageSkeleton,
  pick: PickPageSkeleton,
  challenge: ChallengePageSkeleton,
  hub: HubPageSkeleton,
  cards: CardsPageSkeleton,
  form: FormPageSkeleton,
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
