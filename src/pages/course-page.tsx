import { useEffect, useMemo, useState } from 'react';
import { Link, useRoute } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import { RouteLoading } from '@/components/route-loading';
import type { CourseChapter, CoursePage, CourseVariation, VariationProgress } from '@/api/catalog';
import { MoveTrainer } from '@/features/catalog/move-trainer';
import { courseColorLabel, courseKindLabel } from '@/features/catalog/constants';
import { useCourse } from '@/features/catalog/use-course';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


interface VariationRow extends CourseVariation {
  chapterTitle: string;
  chapterId: string;
}

function flattenVariations(course: CoursePage): VariationRow[] {
  return course.chapters.flatMap((ch: CourseChapter) =>
    ch.variations.map((v) => ({
      ...v,
      chapterId: ch.id,
      chapterTitle: ch.title,
    })),
  );
}


function CourseHeader() {
  return (
    <div className="flex flex-col gap-3">
      <Link
        href={ROUTES.catalog}
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
      >
        ← {STR.course.backToCatalog}
      </Link>
    </div>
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
          {STR.course.backToCatalog}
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


function CourseMeta({ course }: { course: CoursePage }) {
  const kindLabel = courseKindLabel(course.kind);
  const colorLabel = courseColorLabel(course.color);
  const level =
    course.ratingMin != null && course.ratingMax != null
      ? `${course.ratingMin}–${course.ratingMax}`
      : null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-ink-2">
      <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
        {kindLabel}
      </span>
      {course.premium ? (
        <span className="rounded-full bg-live/15 px-2 py-0.5 text-[11px] font-medium text-live">
          {STR.billing.planNames.LITE}
        </span>
      ) : null}
      <span>{colorLabel}</span>
      <span aria-hidden>·</span>
      <span>
        {course.authorName} — {STR.course.metaAuthor}
      </span>
      <span aria-hidden>·</span>
      <span>
        {course.estimatedMinutes} {STR.course.metaMinutes}
      </span>
      <span aria-hidden>·</span>
      <span>
        {course.variationCount} {STR.course.metaVariations} · {course.chapterCount}{' '}
        {STR.course.metaChapters}
      </span>
      {level ? (
        <>
          <span aria-hidden>·</span>
          <span>
            {STR.course.metaLevel}: {level}
          </span>
        </>
      ) : null}
    </div>
  );
}


function CourseProgressBar({ trained, total }: { trained: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((trained / total) * 100);
  return (
    <div className="flex max-w-md flex-col gap-2">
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


function VariationRowItem({
  variation,
  progress,
  onTrain,
}: {
  variation: VariationRow;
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
            trained ? 'bg-good/15 text-good' : 'bg-surface-3 text-ink-2',
          )}
        >
          {trained ? STR.course.statusTrained : STR.course.statusNew}
          {trained && progress ? ` · ${progress.trainedCount}` : ''}
        </span>
        <Button size="sm" type="button" onClick={onTrain}>
          {STR.course.train}
        </Button>
      </div>
    </li>
  );
}


function CourseVariations({
  course,
  courseProgress,
  onTrain,
}: {
  course: CoursePage;
  courseProgress: Record<string, VariationProgress>;
  onTrain: (variationId: string) => void;
}) {
  
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      {course.chapters.map((chapter) => (
        <section key={chapter.id} className="flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-[15px] font-semibold text-ink">{chapter.title}</h3>
            {chapter.description ? (
              <p className="text-sm text-ink-2">{chapter.description}</p>
            ) : null}
          </div>
          <ul className="flex flex-col gap-2">
            {chapter.variations.map((variation) => (
              <VariationRowItem
                key={variation.id}
                variation={{ ...variation, chapterId: chapter.id, chapterTitle: chapter.title }}
                progress={courseProgress[variation.id]}
                onTrain={() => onTrain(variation.id)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}


function CourseBody() {
  const [match, params] = useRoute(ROUTES.course);
  const courseId = match ? params?.id : undefined;

  const { course, progressByVariation, isLoading, isError, notFound, gated, refetch } =
    useCourse(courseId);

  const [activeVariationId, setActiveVariationId] = useState<string | null>(null);

  
  useEffect(() => {
    setActiveVariationId(null);
  }, [courseId]);

  const variations = useMemo<VariationRow[]>(
    () => (course ? flattenVariations(course) : []),
    [course],
  );
  const activeVariation = variations.find((v) => v.id === activeVariationId) ?? null;

  if (isLoading) return <RouteLoading />;

  if (isError) {
    return (
      <p role="alert" className="text-sm text-miss">
        {STR.course.errorLoad}
      </p>
    );
  }

  if (notFound || !course) return <CourseNotFound />;

  
  
  if (gated) {
    return <CoursePremiumGate />;
  }

  return (
    <div className="flex flex-col gap-5">
      
      <div className="flex max-w-4xl flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
            {course.title}
          </h1>
          <p className="max-w-[68ch] text-sm text-ink-2">{course.description}</p>
        </div>
        <CourseMeta course={course} />
        <CourseProgressBar trained={course.progress.learned} total={course.progress.total} />
      </div>

      {activeVariation ? (
        <MoveTrainer
          key={activeVariation.id}
          variation={activeVariation}
          
          
          onComplete={() => {
            void refetch();
          }}
          onExit={() => setActiveVariationId(null)}
        />
      ) : (
        <CourseVariations
          course={course}
          courseProgress={progressByVariation}
          onTrain={setActiveVariationId}
        />
      )}
    </div>
  );
}


export function CoursePage() {
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <CourseHeader />
      <CourseBody />
    </div>
  );
}
