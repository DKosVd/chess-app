import { useEffect, useState } from 'react';
import { Link, useRoute } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import { Pager } from '@/components/ui/pager';
import { SkeletonButton, SkeletonStatus, SkeletonText } from '@/components/skeletons';
import { Skeleton } from '@/components/ui/skeleton';
import { CourseSkeleton } from '@/features/catalog/course-skeleton';
import { CoverImage } from '@/features/catalog/cover-image';
import type { CourseChapter, CoursePage, CourseVariation, VariationProgress } from '@/api/catalog';
import { MoveTrainer } from '@/features/catalog/move-trainer';
import { courseColorLabel, courseKindLabel } from '@/features/catalog/constants';
import { useCourse } from '@/features/catalog/use-course';
import { useCourseChapters } from '@/features/catalog/use-course-chapters';
import { VideoPlayer } from '@/features/video/video-player';
import { videoSourceOf } from '@/features/video/video-source';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function CourseBackLink() {
  return (
    <Link
      href={ROUTES.catalog}
      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
    >
      ← {STR.catalog.backToCatalog}
    </Link>
  );
}


function CourseNotFound() {
  return (
    <Card className="max-w-xl border-dashed border-border-strong">
      <CardHeader>
        <CardTitle>{STR.course.notFoundTitle}</CardTitle>
        <CardDescription>{STR.course.notFoundText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={ROUTES.catalog}
          className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
        >
          {STR.catalog.backToCatalog}
        </Link>
      </CardContent>
    </Card>
  );
}


function CoursePremiumGate() {
  return (
    <Card className="max-w-xl border-dashed border-border-strong">
      <CardHeader>
        <CardTitle>{STR.course.premiumGateTitle}</CardTitle>
        <CardDescription>{STR.course.premiumGateText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={ROUTES.billing}
          className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
        >
          {STR.course.premiumGateCta}
        </Link>
      </CardContent>
    </Card>
  );
}


function courseMetaParts(course: CoursePage): string[] {
  const level =
    course.ratingMin != null && course.ratingMax != null
      ? `${course.ratingMin}–${course.ratingMax}`
      : null;
  return [
    courseColorLabel(course.color),
    `${course.authorName} — ${STR.course.metaAuthor}`,
    `${course.estimatedMinutes} ${STR.course.metaMinutes}`,
    `${course.variationCount} ${STR.course.metaVariations} · ${course.chapterCount} ${STR.course.metaChapters}`,
    ...(level ? [`${STR.course.metaLevel}: ${level}`] : []),
  ];
}


function CourseMeta({
  course,
  layout = 'inline',
}: {
  course: CoursePage;
  
  layout?: 'inline' | 'stacked';
}) {
  const kindLabel = courseKindLabel(course.kind);
  const parts = courseMetaParts(course);
  const badges = (
    <span className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-text">
        {kindLabel}
      </span>
      {course.premium ? (
        <span className="rounded-full bg-live-soft px-2 py-0.5 text-[11px] font-medium text-live-text">
          {STR.billing.planNames.LITE}
        </span>
      ) : null}
    </span>
  );

  if (layout === 'stacked') {
    return (
      <div className="flex flex-col gap-1.5 text-[13px] text-ink-2">
        {badges}
        {parts.map((part) => (
          <span key={part}>{part}</span>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-ink-2">
      {badges}
      {parts.map((part) => (
        <span key={part} className="flex items-center gap-3">
          <span aria-hidden>·</span>
          <span>{part}</span>
        </span>
      ))}
    </div>
  );
}


function CourseProgressBar({ trained, total }: { trained: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((trained / total) * 100);
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] text-ink-2">{STR.course.progressTitle}</span>
        <span className="figure text-[13px] text-ink-2">
          {trained} / {total}
        </span>
      </div>
      <Meter percent={percent} label={STR.course.progressTitle} showValue={false} />
    </div>
  );
}


function CourseHero({
  course,
  layout = 'page',
}: {
  course: CoursePage;
  
  layout?: 'page' | 'board';
}) {
  const onBoard = layout === 'board';

  return (
    <div className={cn('flex flex-col gap-3', onBoard ? 'w-full' : 'max-w-4xl')}>
      
      {onBoard ? null : <CoverImage owner={course} priority />}
      <div className="flex flex-col gap-1">
        <h1
          className={cn(
            'leading-tight font-semibold tracking-[-0.02em] text-ink',
            onBoard ? 'text-[17px] tracking-[-0.01em]' : 'text-[26px]',
          )}
        >
          {course.title}
        </h1>
        <p
          className={cn(
            'text-ink-2',
            
            
            
            onBoard ? 'line-clamp-2 text-[13px] text-ink-3' : 'max-w-[68ch] text-sm',
          )}
        >
          {course.description}
        </p>
      </div>
      <CourseMeta course={course} layout={onBoard ? 'stacked' : 'inline'} />
      <CourseProgressBar trained={course.progress.learned} total={course.progress.total} />
    </div>
  );
}


function VariationRowItem({
  variation,
  progress,
  onTrain,
}: {
  variation: CourseVariation;
  progress: VariationProgress | undefined;
  onTrain: () => void;
}) {
  const trained = (progress?.trainedCount ?? 0) > 0;
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-sm font-medium text-ink">{variation.title}</p>
        {variation.text ? <p className="text-[13px] text-ink-2">{variation.text}</p> : null}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-[11px] font-medium',
            trained ? 'bg-good-soft text-good-text' : 'bg-surface-3 text-ink-2',
          )}
        >
          {trained ? STR.course.statusTrained : STR.course.statusNew}
          {trained && progress ? ` · ${progress.trainedCount}` : ''}
        </span>
        <Button variant="outline" size="sm" type="button" onClick={onTrain}>
          {STR.course.train}
        </Button>
      </div>
    </li>
  );
}


function VariationRowSkeleton() {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <SkeletonText textClass="text-sm font-medium" className="w-40" />
        <SkeletonText textClass="text-[13px]" className="w-56" />
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Skeleton className="h-5 w-20 rounded-full" />
        <SkeletonButton />
      </div>
    </li>
  );
}


function ChapterTab({
  chapter,
  active,
  onSelect,
}: {
  chapter: CourseChapter;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className={cn(
        'flex min-w-0 flex-col gap-0.5 rounded-md border px-3 py-2 text-left transition-colors',
        active
          ? 'border-accent bg-accent-soft text-ink'
          : 'border-border bg-surface text-ink-2 hover:text-ink',
      )}
    >
      <span className="truncate text-sm font-medium">{chapter.title}</span>
      <span className="figure text-[11px] text-ink-3">
        {chapter.variationCount ?? chapter.variations.length} {STR.course.metaVariations}
      </span>
    </button>
  );
}


function CourseVariations({
  course,
  courseProgress,
  chapterId,
  onSelectChapter,
  lines,
  onTrain,
  onRefresh,
}: {
  course: CoursePage;
  courseProgress: Record<string, VariationProgress>;
  chapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  lines: ReturnType<typeof useCourseChapters>;
  onTrain: (variation: CourseVariation) => void;
  
  onRefresh?: () => void;
}) {
  const chapter = course.chapters.find((item) => item.id === chapterId) ?? course.chapters[0];

  return (
    
    <div className="flex max-w-4xl flex-col gap-4">
      {course.chapters.length > 1 ? (
        <div role="group" aria-label={STR.course.chaptersLabel} className="flex flex-wrap gap-2">
          {course.chapters.map((item) => (
            <ChapterTab
              key={item.id}
              chapter={item}
              active={item.id === chapter?.id}
              onSelect={() => onSelectChapter(item.id)}
            />
          ))}
        </div>
      ) : null}

      {chapter ? (
        <section className="flex flex-col gap-2">
          
          <CoverImage owner={chapter} />
          <div className="flex flex-col gap-0.5">
            <h3 className="text-[15px] font-semibold text-ink">{chapter.title}</h3>
            {chapter.description ? (
              <p className="text-sm text-ink-2">{chapter.description}</p>
            ) : null}
          </div>

          
          <VideoPlayer
            source={videoSourceOf(chapter)}
            title={STR.video.titles.chapter}
            onRefresh={onRefresh}
          />

          {lines.isLoading ? (
            <SkeletonStatus>
              <ul className="flex flex-col gap-2">
                {Array.from({ length: 3 }, (_, index) => (
                  <VariationRowSkeleton key={index} />
                ))}
              </ul>
            </SkeletonStatus>
          ) : lines.isError ? (
            <p role="alert" className="text-sm text-miss-text">
              {STR.course.errorLoad}
            </p>
          ) : lines.variations.length === 0 ? (
            
            <p className="text-sm text-ink-2">{STR.course.emptyVariations}</p>
          ) : (
            <ul
              aria-busy={lines.isFetching}
              className={cn(
                'flex flex-col gap-2 transition-opacity',
                lines.isFetching && 'opacity-60',
              )}
            >
              {lines.variations.map((variation) => (
                <VariationRowItem
                  key={variation.id}
                  variation={variation}
                  progress={courseProgress[variation.id]}
                  onTrain={() => onTrain(variation)}
                />
              ))}
            </ul>
          )}

          <Pager
            page={lines.page}
            totalPages={lines.totalPages}
            onPrev={() => lines.setPage(lines.page - 1)}
            onNext={() => lines.setPage(lines.page + 1)}
          />
        </section>
      ) : (
        
        <p className="text-sm text-ink-2">{STR.course.emptyChapters}</p>
      )}
    </div>
  );
}


function CourseBody() {
  const [match, params] = useRoute(ROUTES.course);
  const courseId = match ? params?.id : undefined;

  const { course, progressByVariation, isLoading, isError, notFound, gated, refetch } =
    useCourse(courseId);

  const [activeVariation, setActiveVariation] = useState<CourseVariation | null>(null);
  
  const [chapterId, setChapterId] = useState<string | null>(null);

  const activeChapterId = chapterId ?? course?.chapters[0]?.id ?? null;
  const lines = useCourseChapters(course?.id, activeChapterId);

  
  useEffect(() => {
    setActiveVariation(null);
    setChapterId(null);
  }, [courseId]);

  if (isLoading) return <CourseSkeleton />;

  if (isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-miss-text">
          {STR.course.errorLoad}
        </p>
        <Button variant="outline" size="sm" type="button" onClick={() => void refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (notFound || !course) return <CourseNotFound />;

  
  
  if (gated) {
    return <CoursePremiumGate />;
  }

  return (
    <div className="flex flex-col gap-5">
      {activeVariation ? (
        
        
        <MoveTrainer
          key={activeVariation.id}
          variation={activeVariation}
          courseColor={course.color}
          pageMeta={
            <div className="flex flex-col gap-3">
              <CourseBackLink />
              <CourseHero course={course} layout="board" />
              
              <VideoPlayer
                source={videoSourceOf(activeVariation)}
                title={STR.video.titles.line}
                onRefresh={() => void refetch()}
              />
            </div>
          }
          
          
          onComplete={() => {
            void refetch();
          }}
          onExit={() => setActiveVariation(null)}
        />
      ) : (
        <>
          <CourseBackLink />
          <CourseHero course={course} />
          
          <VideoPlayer
            source={videoSourceOf(course)}
            title={STR.video.titles.course}
            onRefresh={() => void refetch()}
          />
          <CourseVariations
            course={course}
            courseProgress={progressByVariation}
            chapterId={activeChapterId}
            onSelectChapter={setChapterId}
            lines={lines}
            onTrain={setActiveVariation}
            onRefresh={() => void refetch()}
          />
        </>
      )}
    </div>
  );
}


export function CoursePage() {
  
  
  return <CourseBody />;
}
