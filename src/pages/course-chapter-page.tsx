import { useRoute } from 'wouter';
import { LoadingArea } from '@/components/ui/loader';
import { Pager } from '@/components/ui/pager';
import { CourseChapterLines } from '@/features/catalog/course-chapter-lines';
import {
  CourseChapterNotFound,
  CourseLoadError,
  CourseNotFound,
  CoursePremiumGate,
} from '@/features/catalog/course-gates';
import { CourseReviewSettings } from '@/features/catalog/course-review-settings';
import { MoveTrainer } from '@/features/catalog/move-trainer';
import { useCourseChapter } from '@/features/catalog/use-course-chapter';
import { VideoBlock } from '@/features/video/video-block';
import { videoSourceOf } from '@/features/video/video-source';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




type ChapterView = ReturnType<typeof useCourseChapter>;


function linePanel(view: ChapterView) {
  return (
    <div className="flex flex-col gap-2">
      {view.repError ? (
        <p role="alert" className="text-[13px] text-miss-text">
          {STR.courseReview.resultError}
        </p>
      ) : view.repSent ? (
        <p role="status" className="text-[13px] text-good-text">
          {STR.courseReview.resultSent}
        </p>
      ) : null}
      {view.requiredAttempts === null ? null : (
        <CourseReviewSettings
          requiredAttempts={view.requiredAttempts}
          onSave={view.saveRequiredAttempts}
          saved={view.settingsSaved}
          error={view.settingsError}
        />
      )}
    </div>
  );
}


function CourseChapterBody() {
  const [match, params] = useRoute(ROUTES.courseChapter);
  const courseId = match ? params?.id : undefined;
  const chapterId = match ? params?.chapterId : undefined;

  const view = useCourseChapter(courseId, chapterId);

  if (view.isLoading) return <LoadingArea size="lg" className="min-h-[50dvh]" />;

  if (view.isError) return <CourseLoadError onRetry={() => void view.refetch()} />;

  if (view.notFound || !view.course) return <CourseNotFound />;

  
  if (view.gated) return <CoursePremiumGate />;

  
  if (view.chapterMissing || !view.chapter) {
    return <CourseChapterNotFound courseId={view.course.id} />;
  }

  
  if (view.selected) {
    return (
      <MoveTrainer
        key={view.selected.id}
        variation={view.selected}
        courseColor={view.course.color}
        onRefresh={() => void view.refetch()}
        
        
        onComplete={(result) => {
          view.recordRep(result.perfect);
          void view.refetchProgress();
        }}
        
        series={view.series}
        
        settings={linePanel(view)}
      />
    );
  }

  return (
    <article className="flex max-w-4xl flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {view.chapter.title}
        </h1>
        {view.chapter.description ? (
          <p className="max-w-[68ch] text-sm text-ink-2">{view.chapter.description}</p>
        ) : null}
      </div>

      
      <VideoBlock
        source={videoSourceOf(view.chapter)}
        title={STR.video.titles.chapter}
        defaultOpen={false}
        onRefresh={() => void view.refetch()}
      />

      {view.lines.isLoading ? (
        <LoadingArea />
      ) : view.lines.isError ? (
        <p role="alert" className="text-sm text-miss-text">
          {STR.course.errorLoad}
        </p>
      ) : view.lines.variations.length === 0 ? (
        
        <p className="text-sm text-ink-2">{STR.course.emptyLines}</p>
      ) : (
        <CourseChapterLines
          courseId={view.course.id}
          chapterId={view.chapter.id}
          variations={view.lines.variations}
          progress={view.progressByVariation}
        />
      )}

      <Pager
        page={view.lines.page}
        totalPages={view.lines.totalPages}
        onPrev={() => view.lines.setPage(view.lines.page - 1)}
        onNext={() => view.lines.setPage(view.lines.page + 1)}
      />
    </article>
  );
}


export function CourseChapterPage() {
  return <CourseChapterBody />;
}
