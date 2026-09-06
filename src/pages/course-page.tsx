import { useEffect, useMemo, useState } from 'react';
import { Link, useRoute } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import type { CourseChapter, CoursePage, CourseVariation } from '@/api/catalog';
import { useAuthStore } from '@/features/auth/auth-store';
import { MoveTrainer } from '@/features/catalog/move-trainer';
import { courseColorLabel, courseKindLabel } from '@/features/catalog/constants';
import { useCourse, useCourseProgress } from '@/features/catalog/use-course';
import { isPremiumVisible } from '@/features/catalog/use-catalog';
import type { VariationTraining } from '@/features/catalog/course-progress-cache';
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
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.catalog.kicker}
      </p>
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
    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-faint">
      <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-medium text-primary">
        {kindLabel}
      </span>
      {course.premium ? (
        <span className="rounded-md border border-amber-300/30 bg-amber-300/10 px-2 py-0.5 font-medium text-amber-300">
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


function CourseProgressBar({
  trained,
  total,
}: {
  trained: number;
  total: number;
}) {
  const percent = total === 0 ? 0 : Math.round((trained / total) * 100);
  return (
    <div className="flex max-w-md flex-col gap-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-ink-muted">{STR.course.progressTitle}</span>
        <span className="tabular text-ink-faint">
          {trained} / {total}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}


function VariationRowItem({
  variation,
  training,
  onTrain,
}: {
  variation: VariationRow;
  training: VariationTraining | undefined;
  onTrain: () => void;
}) {
  const trained = Boolean(training && training.trainedCount > 0);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface-2/60 px-3 py-2.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-sm font-medium text-ink">{variation.title}</p>
        {variation.text ? (
          <p className="text-xs text-ink-faint">{variation.text}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span
          className={cn(
            'rounded-md border px-2 py-0.5 text-xs font-medium',
            trained
              ? 'border-success/30 bg-success/10 text-success'
              : 'border-border-strong bg-surface-2 text-ink-muted',
          )}
        >
          {trained ? STR.course.statusTrained : STR.course.statusNew}
          {trained && training ? ` · ${training.trainedCount}` : ''}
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
  courseProgress: Record<string, VariationTraining>;
  onTrain: (variationId: string) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      {course.chapters.map((chapter) => (
        <section key={chapter.id} className="flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-base font-semibold tracking-tight text-ink">
              {chapter.title}
            </h3>
            {chapter.description ? (
              <p className="text-sm text-ink-muted">{chapter.description}</p>
            ) : null}
          </div>
          <ul className="flex flex-col gap-2">
            {chapter.variations.map((variation) => (
              <VariationRowItem
                key={variation.id}
                variation={{ ...variation, chapterId: chapter.id, chapterTitle: chapter.title }}
                training={courseProgress[variation.id]}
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
  const user = useAuthStore((s) => s.user);

  const { course, isLoading, isError, notFound } = useCourse(courseId);
  const progress = useCourseProgress(user?.id, courseId ?? '');

  const [activeVariationId, setActiveVariationId] = useState<string | null>(null);

  
  useEffect(() => {
    setActiveVariationId(null);
  }, [courseId]);

  const variations = useMemo<VariationRow[]>(
    () => (course ? flattenVariations(course) : []),
    [course],
  );
  const activeVariation =
    variations.find((v) => v.id === activeVariationId) ?? null;
  const trainedCount = useMemo(
    () => Object.values(progress.courseProgress).filter((t) => t.trainedCount > 0).length,
    [progress.courseProgress],
  );

  if (isLoading) return <RouteLoading />;

  if (isError) {
    return (
      <p role="alert" className="text-sm text-danger">
        {STR.course.errorLoad}
      </p>
    );
  }

  if (notFound || !course) return <CourseNotFound />;

  
  if (user && course.premium && !isPremiumVisible(user.tier, course.premium)) {
    return <CoursePremiumGate />;
  }

  return (
    <div className="flex max-w-4xl flex-col gap-5">
      
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{course.title}</h1>
          <p className="text-sm text-ink-muted">{course.description}</p>
        </div>
        <CourseMeta course={course} />
        <CourseProgressBar trained={trainedCount} total={variations.length} />
      </div>

      {activeVariation ? (
        <MoveTrainer
          key={activeVariation.id}
          variation={activeVariation}
          onComplete={(result) =>
            progress.recordTrained(activeVariation.id, result.perfect)
          }
          onExit={() => setActiveVariationId(null)}
        />
      ) : (
        <CourseVariations
          course={course}
          courseProgress={progress.courseProgress}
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
