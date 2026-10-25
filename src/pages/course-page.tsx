import { TreeStructure } from '@phosphor-icons/react';
import { Link, useRoute } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Meter } from '@/components/ui/meter';
import { LoadingArea } from '@/components/ui/loader';
import type { CoursePage } from '@/api/catalog';
import { PieceGlyph } from '@/features/board-prefs/components/piece-glyph';
import { CoverImage } from '@/features/catalog/components/cover-image';
import { CourseChapters } from '@/features/catalog/components/course-chapters';
import { COURSE_DESCRIPTION_BOX, descriptionNeedsToggle } from '@/features/catalog/constants';
import { useExpandedText } from '@/features/catalog/hooks/use-expanded-text';
import {
  CourseLoadError,
  CourseNotFound,
  CoursePremiumGate,
} from '@/features/catalog/components/course-gates';
import {
  courseColorLabel,
  courseKindLabel,
  courseExplorerHref,
  courseReviewHref,
} from '@/features/catalog/constants';
import { CourseReviewSettings } from '@/features/catalog/components/course-review-settings';
import { CourseSettingsHelp } from '@/features/catalog/components/course-settings-help';
import { CourseSettingsTools } from '@/features/catalog/components/course-settings-sheet';
import { useCourse } from '@/features/catalog/hooks/use-course';
import { useCourseSettings } from '@/features/catalog/hooks/use-course-settings';
import { VideoBlock } from '@/features/video/components/video-block';
import { videoSourceOf } from '@/features/video/utils/video-source';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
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


function CourseColorGlyph({ color }: { color: string }) {
  if (color === 'WHITE') return <PieceGlyph code="wK" className="size-5" />;
  if (color === 'BLACK') return <PieceGlyph code="bK" className="size-5" />;
  return (
    <span className="flex shrink-0 gap-0.5">
      <PieceGlyph code="wK" className="size-5" />
      <PieceGlyph code="bK" className="size-5" />
    </span>
  );
}


function CourseMeta({ course }: { course: CoursePage }) {
  const level =
    course.ratingMin != null && course.ratingMax != null
      ? `${course.ratingMin}–${course.ratingMax}`
      : null;

  return (
    <div className="flex flex-col gap-2">
      <span className="flex flex-wrap items-center gap-2">
        <Badge variant="accent" size="sm">
          {courseKindLabel(course.kind)}
        </Badge>
        {course.premium ? (
          <Badge variant="premium" size="sm">
            {STR.billing.planNames.LITE}
          </Badge>
        ) : null}
      </span>
      <ul className="flex flex-col gap-1 text-[13px] text-ink-2">
        
        <li>
          <CourseColorGlyph color={course.color} />
          <span className="sr-only">{courseColorLabel(course.color)}</span>
        </li>
        <li>
          {STR.course.metaAuthor} — {course.authorName}
        </li>
        <li>
          {course.estimatedMinutes} {STR.course.metaMinutes}
        </li>
        <li>
          {course.variationCount}{' '}
          {pluralForm(course.variationCount, STR.course.metaVariationsForms)} ·{' '}
          {course.chapterCount} {pluralForm(course.chapterCount, STR.course.metaChaptersForms)}
        </li>
        {level ? (
          <li>
            {STR.course.metaLevel} — {level}
          </li>
        ) : null}
      </ul>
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


function CourseDescription({ text }: { text: string }) {
  const { expanded, toggle } = useExpandedText();
  const long = descriptionNeedsToggle(text);

  return (
    <div className="flex max-w-[68ch] flex-col items-start gap-1.5">
      <p
        id={DESCRIPTION_ID}
        className={cn('text-sm text-ink-2', !expanded && long && COURSE_DESCRIPTION_BOX)}
      >
        {text}
      </p>
      
      {long ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={DESCRIPTION_ID}
          onClick={toggle}
          className="text-[13px] font-medium text-accent-text transition-colors hover:underline"
        >
          {expanded ? STR.course.descriptionCollapse : STR.course.descriptionReadMore}
        </button>
      ) : null}
    </div>
  );
}


const DESCRIPTION_ID = 'course-description';


function CourseHero({ course }: { course: CoursePage }) {
  return (
    <div className="flex max-w-4xl flex-col gap-3">
      
      <CoverImage owner={course} priority className="max-w-sm" />
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {course.title}
        </h1>
        <CourseDescription text={course.description} />
      </div>
      <CourseMeta course={course} />
      <CourseProgressBar trained={course.progress.learned} total={course.progress.total} />
    </div>
  );
}


function CourseReviewLink({ course }: { course: CoursePage }) {
  const due = course.dueCount ?? 0;

  return (
    <div
      
      
      
      
      className={cn(
        'flex max-w-4xl flex-wrap items-center justify-between gap-3',
        'rounded-md border border-accent-edge bg-accent-soft px-3 py-2.5',
      )}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-ink">{STR.courseReview.title}</span>
          
          {due > 0 ? (
            <Badge variant="neutral" size="sm">
              {due} {STR.courseReview.dueBadge}
            </Badge>
          ) : null}
        </span>
        <span className="text-[13px] text-ink-2">
          {due > 0 ? STR.courseReview.dueHint : STR.courseReview.nothingDue}
        </span>
      </span>
      <Link href={courseReviewHref(course.id)} className={cn(buttonVariants({ size: 'sm' }))}>
        {due > 0 ? STR.courseReview.repeat : STR.courseReview.open}
      </Link>
    </div>
  );
}


function CourseSettingsAside({ courseId, allowed }: { courseId: string; allowed: boolean }) {
  const settings = useCourseSettings(courseId, allowed);

  return (
    <aside
      
      data-course-aside=""
      
      className="relative hidden flex-col gap-3 rounded-md border border-border bg-surface px-3 py-2.5 lg:flex"
    >
      
      <div className="absolute top-1 right-1">
        <CourseSettingsHelp />
      </div>
      {settings.requiredAttempts === null ? null : (
        <CourseReviewSettings
          requiredAttempts={settings.requiredAttempts}
          quizTiming={settings.quizTiming}
          quizDepthMoves={settings.quizDepthMoves}
          autoNextRepetition={settings.autoNextRepetition}
          onSave={settings.saveSettings}
          saving={settings.settingsSaving}
          saved={settings.settingsSaved}
          error={settings.settingsError}
        />
      )}
    </aside>
  );
}


function CourseBody() {
  const [match, params] = useRoute(ROUTES.course);
  const courseId = match ? params?.id : undefined;

  const { course, isLoading, isError, notFound, gated, refetch } = useCourse(courseId);

  if (isLoading) return <LoadingArea size="lg" className="min-h-[50dvh]" />;

  if (isError) return <CourseLoadError onRetry={() => void refetch()} />;

  if (notFound || !course) return <CourseNotFound />;

  
  
  if (gated) return <CoursePremiumGate />;

  return (
    <article className="flex flex-col gap-5">
      <CourseBackLink />
      <CourseHero course={course} />
      
      <CourseReviewLink course={course} />
      
      <VideoBlock
        source={videoSourceOf(course)}
        title={STR.video.titles.course}
        defaultOpen={false}
        onRefresh={() => void refetch()}
      />
      
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <CourseChapters
          courseId={course.id}
          chapters={course.chapters}
          action={<CourseSettingsTools courseId={course.id} />}
        />
        
        <div data-course-side className="flex flex-col gap-3">
          <CourseSettingsAside courseId={course.id} allowed />
          <Link
            href={courseExplorerHref(course.id)}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'justify-center max-lg:hidden',
            )}
          >
            <TreeStructure aria-hidden="true" className="size-4" />
            {STR.catalog.explorer.openLink}
          </Link>
        </div>
      </div>
    </article>
  );
}


export function CoursePage() {
  return <CourseBody />;
}
