import { Link, useLocation, useRoute } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { LoadingArea } from '@/components/ui/loader';
import { Pager } from '@/components/ui/pager';
import { CourseChapterLines } from '@/features/catalog/components/course-chapter-lines';
import {
  CourseChapterNotFound,
  CourseLoadError,
  CourseNotFound,
  CoursePremiumGate,
} from '@/features/catalog/components/course-gates';
import { MoveTrainer } from '@/features/catalog/components/move-trainer';
import { courseLineHref } from '@/features/catalog/constants';
import { useCourseChapter } from '@/features/catalog/hooks/use-course-chapter';
import { lineKindOf } from '@/features/catalog/utils/line-kind';
import { VideoBlock } from '@/features/video/components/video-block';
import { videoSourceOf } from '@/features/video/utils/video-source';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




type ChapterView = ReturnType<typeof useCourseChapter>;


function repNote(view: ChapterView) {
  if (!view.repError) return null;
  return (
    <p role="alert" className="text-[13px] text-miss-text">
      {STR.courseReview.resultError}
    </p>
  );
}


function CourseChapterBody() {
  const [match, params] = useRoute(ROUTES.courseChapter);
  const courseId = match ? params?.id : undefined;
  const chapterId = match ? params?.chapterId : undefined;
  const [, go] = useLocation();

  const view = useCourseChapter(courseId, chapterId);

  if (view.isLoading) return <LoadingArea size="lg" className="min-h-[50dvh]" />;

  if (view.isError) return <CourseLoadError onRetry={() => void view.refetch()} />;

  if (view.notFound || !view.course) return <CourseNotFound />;

  
  if (view.gated) return <CoursePremiumGate />;

  
  if (view.chapterMissing || !view.chapter) {
    return <CourseChapterNotFound courseId={view.course.id} />;
  }

  
  if (view.selected) {
    
    const next = view.nextLine;
    
    const kind = lineKindOf(view.selected);
    
    
    const firstPass = view.firstPass && kind !== 'exercise';
    return (
      <MoveTrainer
        key={view.selected.id}
        variation={view.selected}
        kind={kind}
        courseColor={view.course.color}
        onRefresh={() => void view.refetch()}
        
        
        
        onContinue={
          next && courseId && chapterId
            ? () => go(courseLineHref(courseId, chapterId, next.id))
            : undefined
        }
        
        
        onComplete={(result) => {
          view.recordRep(result.perfect);
          void view.refetchProgress();
        }}
        
        
        
        autoAdvance={view.autoNextRepetition}
        
        series={view.series}
        
        
        
        
        firstPass={firstPass}
        showLine={view.showLine && kind !== 'exercise'}
        
        depthMoves={view.depthMoves}
        
        note={repNote(view)}
        
        exitLabel={STR.course.backToLines}
        onExit={
          courseId && chapterId
            ? () =>
                go(ROUTES.courseChapter.replace(':id', courseId).replace(':chapterId', chapterId))
            : undefined
        }
      />
    );
  }

  return (
    <article className="flex max-w-4xl flex-col gap-5">
      
      <Link
        href={ROUTES.course.replace(':id', view.course.id)}
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
      >
        ← {STR.course.backToCourse}
      </Link>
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
        alwaysPlaying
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
