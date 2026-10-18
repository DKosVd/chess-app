import { useRoute } from 'wouter';
import { BoardLayout } from '@/features/board/components/board-layout';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { orientationForSide } from '@/features/board/utils/chess-utils';
import { CourseExplorerPanel } from '@/features/catalog/components/course-explorer-panel';
import { courseHref } from '@/features/catalog/constants';
import { useCourseExplorer } from '@/features/catalog/hooks/use-course-explorer';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function CourseExplorerHeader() {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {STR.catalog.explorer.title}
      </h1>
      <p className="text-[13px] text-ink-2">{STR.catalog.explorer.lead}</p>
    </div>
  );
}


function CourseExplorerBody({ courseId }: { courseId: string }) {
  const view = useCourseExplorer(courseId);

  return (
    <BoardLayout
      header={<CourseExplorerHeader />}
      turn={view.turn}
      flip={view.flip}
      board={
        <InteractiveBoard
          fen={view.fen}
          orientation={orientationForSide(view.turn, view.flip.flipped)}
          squareStyles={view.input.squareStyles}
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
          tab={view.tab}
          onTabChange={view.setTab}
          book={view.book}
          played={view.played}
          onPlay={view.playBookMove}
          onReset={view.reset}
          courseHref={courseHref(courseId)}
        />
      }
    />
  );
}


export function CourseExplorerPage() {
  const [match, params] = useRoute(ROUTES.courseExplorer);
  const courseId = match ? params?.id : undefined;

  
  
  if (!courseId) {
    return (
      <div className="flex flex-col gap-4">
        <CourseExplorerHeader />
        <a href={ROUTES.catalog} className="text-sm text-accent-text">
          {STR.catalog.backToCatalog}
        </a>
      </div>
    );
  }

  return <CourseExplorerBody key={courseId} courseId={courseId} />;
}
