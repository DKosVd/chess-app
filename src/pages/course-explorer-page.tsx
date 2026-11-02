import { useLocation, useRoute } from 'wouter';
import { LoadingArea } from '@/components/ui/loader';
import { EnginePanel } from '@/features/analysis/components/engine-panel';
import { BoardLayout } from '@/features/board/components/board-layout';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { orientationForSide } from '@/features/board/utils/chess-utils';
import { TaskBack } from '@/features/task-actions/components/task-back';
import {
  CourseLoadError,
  CourseNotFound,
  CoursePremiumGate,
} from '@/features/catalog/components/course-gates';
import { CourseExplorerPanel } from '@/features/catalog/components/course-explorer-panel';
import { courseHref } from '@/features/catalog/constants';
import { useCourse } from '@/features/catalog/hooks/use-course';
import { useCourseExplorer } from '@/features/catalog/hooks/use-course-explorer';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function CourseExplorerHeader({ courseTitle }: { courseTitle: string | null }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {courseTitle ?? STR.catalog.explorer.title}
      </h1>
      <p className="text-[13px] text-ink-2">{STR.catalog.explorer.lead}</p>
    </div>
  );
}


function CourseExplorerBoard({
  courseId,
  courseTitle,
}: {
  courseId: string;
  courseTitle: string | null;
}) {
  const view = useCourseExplorer(courseId);
  const [, navigate] = useLocation();

  return (
    <BoardLayout
      
      back={
        <TaskBack
          exit={{
            label: STR.course.backToCourse,
            onExit: () => navigate(ROUTES.course.replace(':id', courseId)),
          }}
        />
      }
      header={<CourseExplorerHeader courseTitle={courseTitle} />}
      turn={view.turn}
      
      turnSpace
      flip={view.flip}
      board={
        <InteractiveBoard
          fen={view.fen}
          lastMove={view.lastMove}
          
          
          
          orientation={orientationForSide('w', view.flip.flipped)}
          squareStyles={view.input.squareStyles}
          
          arrows={view.arrows}
          look={view.look}
          showNotation={view.showNotation}
          onPieceDrop={view.input.makeDrop}
          onSquareClick={view.input.selectSquare}
          promotion={view.input.pendingPromotion}
          onPromotionPick={view.input.promote}
          onPromotionCancel={view.input.cancelPromotion}
        />
      }
      panel={
        <CourseExplorerPanel
          bookOpen={view.bookOpen}
          onToggleBook={view.toggleBook}
          book={view.book}
          history={{
            tokens: view.history.tokens,
            currentId: view.history.currentId,
            viewing: view.history.viewing,
            canPrev: view.history.canPrev,
            canNext: view.history.canNext,
            onJump: view.history.jumpTo,
            onStart: view.history.toStart,
            onPrev: view.history.toPrev,
            onNext: view.history.toNext,
            onEnd: view.history.toEnd,
          }}
          onPlay={view.playBookMove}
          onHover={view.hoverMove}
          onHoverEnd={view.clearHover}
          
          engineHeader={
            <EnginePanel
              engine={view.engine}
              fen={view.fen}
              turn={view.shownTurn}
              onPlayLine={view.playUci}
            />
          }
          courseHref={courseHref(courseId)}
        />
      }
    />
  );
}


function CourseExplorerBody({ courseId }: { courseId: string }) {
  const course = useCourse(courseId);

  if (course.isLoading) return <LoadingArea size="lg" className="min-h-[50dvh]" />;
  if (course.notFound) return <CourseNotFound />;
  if (course.gated) return <CoursePremiumGate />;
  if (course.isError) return <CourseLoadError onRetry={course.refetch} />;

  return <CourseExplorerBoard courseId={courseId} courseTitle={course.course?.title ?? null} />;
}


export function CourseExplorerPage() {
  const [match, params] = useRoute(ROUTES.courseExplorer);
  const courseId = match ? params?.id : undefined;

  
  
  if (!courseId) {
    return (
      <div className="flex flex-col gap-4">
        <CourseExplorerHeader courseTitle={null} />
        <a href={ROUTES.catalog} className="text-sm text-accent-text">
          {STR.catalog.backToCatalog}
        </a>
      </div>
    );
  }

  return <CourseExplorerBody key={courseId} courseId={courseId} />;
}
