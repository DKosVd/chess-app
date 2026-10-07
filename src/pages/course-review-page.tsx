import { Link, useRoute } from 'wouter';
import { REQUIRED_ATTEMPTS_RANGE, type CoursePage, type CourseReviewItem } from '@/api/catalog';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { LoadingArea } from '@/components/ui/loader';
import { Segmented } from '@/components/ui/segmented';
import {
  CourseLoadError,
  CourseNotFound,
  CoursePremiumGate,
} from '@/features/catalog/course-gates';
import { courseHref, courseReviewHref } from '@/features/catalog/constants';
import { splitLineTitle } from '@/features/catalog/line-title';
import { MoveTrainer } from '@/features/catalog/move-trainer';
import { useCourseReviewScreen } from '@/features/catalog/use-course-review';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




const LINE_STATUS_TONE: Record<
  CourseReviewItem['progress']['status'],
  NonNullable<BadgeProps['variant']>
> = {
  LEARNING: 'info',
  READY: 'warning',
  SCHEDULED: 'neutral',
  MASTERED: 'success',
};


function CourseReviewHeader({ course }: { course: CoursePage }) {
  return (
    <div className="flex max-w-4xl flex-col gap-3">
      <Link
        href={courseHref(course.id)}
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
      >
        ← {STR.courseReview.backToCourse}
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {STR.courseReview.title}
        </h1>
        <p className="max-w-[68ch] text-sm text-ink-2">
          {course.title} — {STR.courseReview.lead}
        </p>
      </div>
    </div>
  );
}


function lineMeta(item: CourseReviewItem): string {
  const parts = [
    `${item.progress.trainedCount ?? 0} ${STR.courseReview.trained}`,
    `${item.progress.independentSolves ?? 0} ${STR.courseReview.streak}`,
  ];
  if ((item.progress.failures ?? 0) > 0) {
    parts.push(`${item.progress.failures} ${STR.courseReview.failures}`);
  }
  
  const until = item.progress.nextReviewAt;
  if (item.progress.status === 'SCHEDULED' && until) {
    parts.push(`${STR.courseReview.waitingUntil}: ${until.slice(0, 10)}`);
  }
  return parts.join(' · ');
}


function CourseReviewRow({ courseId, item }: { courseId: string; item: CourseReviewItem }) {
  const { title, subtitle } = splitLineTitle(item.variation.title);

  return (
    <li>
      <Link
        href={courseReviewHref(courseId, item.variation.id)}
        
        
        aria-label={`${STR.courseReview.repeat}: ${title}`}
        className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2.5 transition-colors hover:border-border-strong"
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-medium text-ink">{title}</span>
          {subtitle ? (
            <span className="line-clamp-2 font-mono text-[13px] text-ink-2">{subtitle}</span>
          ) : null}
          <span className="text-[13px] text-ink-3">{lineMeta(item)}</span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <Badge variant={LINE_STATUS_TONE[item.progress.status]} size="sm">
            {STR.courseReview.status[item.progress.status]}
          </Badge>
          <span aria-hidden className="text-[13px] font-medium text-accent-text">
            {STR.courseReview.repeat}
          </span>
        </span>
      </Link>
    </li>
  );
}


function CourseReviewQueue({ courseId, items }: { courseId: string; items: CourseReviewItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-ink-2">{STR.courseReview.queueEmpty}</p>;
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
          {STR.courseReview.queueTitle}
        </h2>
        <p className="text-[13px] text-ink-3">{STR.courseReview.queueHint}</p>
      </div>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <CourseReviewRow key={item.variation.id} courseId={courseId} item={item} />
        ))}
      </ul>
    </section>
  );
}


function CourseReviewBody() {
  const [match, params] = useRoute(ROUTES.courseReview);
  const courseId = match ? params?.id : undefined;
  const view = useCourseReviewScreen(courseId);

  if (view.isLoading) return <LoadingArea size="lg" className="min-h-[50dvh]" />;

  if (view.isError) return <CourseLoadError onRetry={() => void view.refetch()} />;

  if (view.notFound || !view.course) return <CourseNotFound />;

  
  if (view.gated) return <CoursePremiumGate />;

  
  if (view.selected) {
    return (
      <MoveTrainer
        key={view.selected.variation.id}
        variation={view.selected.variation}
        courseColor={view.course.color}
        exitLabel={STR.courseReview.backToQueue}
        onRefresh={() => void view.refetch()}
        
        onComplete={(result) => view.recordRep(result.perfect)}
        onExit={view.closeLine}
      />
    );
  }

  return (
    <article className="flex max-w-4xl flex-col gap-5">
      <CourseReviewHeader course={view.course} />

      
      {view.repError ? (
        <p role="alert" className="text-sm text-miss-text">
          {STR.courseReview.resultError}
        </p>
      ) : view.repSent ? (
        <p role="status" className="text-sm text-good-text">
          {STR.courseReview.resultSent}
        </p>
      ) : null}

      {view.requiredAttempts === null ? null : (
        <div className="flex flex-col gap-2">
          <Segmented
            label={STR.courseReview.settingsTitle}
            size="sm"
            value={String(view.requiredAttempts)}
            onChange={(value) => view.saveRequiredAttempts(Number(value))}
            options={REQUIRED_ATTEMPTS_RANGE.map((count) => ({
              value: String(count),
              label: String(count),
            }))}
          />
          <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.courseReview.settingsHint}</p>
          {view.settingsError ? (
            <p role="alert" className="text-[13px] text-miss-text">
              {STR.courseReview.settingsError}
            </p>
          ) : view.settingsSaved ? (
            <p role="status" className="text-[13px] text-good-text">
              {STR.courseReview.settingsSaved}
            </p>
          ) : null}
        </div>
      )}

      <CourseReviewQueue courseId={view.course.id} items={view.items} />
    </article>
  );
}


export function CourseReviewPage() {
  return <CourseReviewBody />;
}
