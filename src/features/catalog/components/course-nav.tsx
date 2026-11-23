import { ArrowLeft, Check, CaretDown } from '@phosphor-icons/react';
import { useState } from 'react';
import { Link } from 'wouter';
import { LoadingArea } from '@/components/ui/loader';
import { Pager } from '@/components/ui/pager';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import type { CourseChapter, VariationProgress } from '@/api/catalog';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { courseChapterHref, courseHref, courseLineHref } from '@/features/catalog/constants';
import { splitLineTitle } from '@/features/catalog/utils/line-title';
import { useCourseChapters } from '@/features/catalog/hooks/use-course-chapters';
import { useCourseNav } from '@/features/catalog/hooks/use-course-nav';




function CourseNavExit({ href, label }: { href: string; label: string }) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton asChild tooltip={label}>
          <Link href={href}>
            <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{label}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}


function CourseNavLine({
  title,
  href,
  progress,
  learned,
  current,
}: {
  title: string;
  href: string;
  progress: VariationProgress | undefined;
  
  learned: boolean;
  current: boolean;
}) {
  const trained = (progress?.trainedCount ?? 0) > 0;

  return (
    <li className="list-none">
      <Link
        href={href}
        
        aria-current={current ? 'true' : undefined}
        
        title={title}
        className={cn(
          'flex items-center gap-2 rounded-md py-1.5 pr-2 pl-2 text-[15px] transition-colors',
          current
            ? 'bg-surface-2 font-medium text-ink'
            : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
        )}
      >
        <span className="min-w-0 flex-1 truncate">{title}</span>
        
        {learned ? (
          <span className="flex shrink-0 items-center text-good-text">
            <Check aria-hidden="true" className="size-3.5" />
            <span className="sr-only">{STR.catalog.card.learned}</span>
          </span>
        ) : trained && progress ? (
          <span className="figure shrink-0 text-[13px] text-ink-3">
            
            <span aria-hidden="true">{progress.trainedCount}</span>
            <span className="sr-only">{`${STR.course.statusTrained}: ${progress.trainedCount}`}</span>
          </span>
        ) : null}
      </Link>
    </li>
  );
}


function CourseNavLines({
  courseId,
  chapterId,
  pickedLineId,
  currentChapter,
  progress,
}: {
  courseId: string;
  chapterId: string;
  
  pickedLineId: string | null;
  
  currentChapter: boolean;
  progress: Record<string, VariationProgress>;
}) {
  const lines = useCourseChapters(courseId, chapterId);

  if (lines.isLoading) return <LoadingArea size="sm" className="min-h-10" />;

  if (lines.isError) {
    return (
      <p role="alert" className="py-1.5 pr-2 pl-2 text-[15px] text-miss-text">
        {STR.course.errorLoad}
      </p>
    );
  }

  if (lines.variations.length === 0) {
    return <p className="py-1.5 pr-2 pl-2 text-[15px] text-ink-3">{STR.course.emptyLines}</p>;
  }

  return (
    <>
      
      <ul
        aria-busy={lines.isFetching}
        className="mt-0.5 mb-1 ml-4 flex flex-col gap-0.5 border-l border-border pl-2"
      >
        {lines.variations.map((variation, index) => (
          <CourseNavLine
            key={variation.id}
            
            
            title={splitLineTitle(variation.title).title}
            href={courseLineHref(courseId, chapterId, variation.id)}
            progress={progress[variation.id]}
            learned={variation.learned === true}
            current={
              variation.id === pickedLineId || (currentChapter && !pickedLineId && index === 0)
            }
          />
        ))}
      </ul>
      <Pager
        page={lines.page}
        totalPages={lines.totalPages}
        onPrev={() => lines.setPage(lines.page - 1)}
        onNext={() => lines.setPage(lines.page + 1)}
        className="mb-1 flex-wrap gap-2 pl-2"
      />
    </>
  );
}


function CourseNavChapter({
  courseId,
  chapter,
  index,
  current,
  pickedLineId,
  progress,
}: {
  courseId: string;
  chapter: CourseChapter;
  
  index: number;
  current: boolean;
  pickedLineId: string | null;
  progress: Record<string, VariationProgress>;
}) {
  const { state, isMobile } = useSidebar();
  const collapsed = state === 'collapsed' && !isMobile;
  const [open, setOpen] = useState(true);
  const linesId = `course-nav-lines-${chapter.id}`;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        type="button"
        isActive={current}
        
        tooltip={`${chapter.title}: ${open ? STR.course.foldChapter : STR.course.unfoldChapter}`}
        
        title={chapter.title}
        aria-expanded={open}
        aria-controls={linesId}
        onClick={() => setOpen((previous) => !previous)}
      >
        
        <span aria-hidden="true" className="figure shrink-0 text-[13px] text-ink-3">
          {index + 1}
        </span>
        {collapsed ? null : (
          <>
            <span className="min-w-0 flex-1 truncate">{chapter.title}</span>
            <span aria-hidden="true" className="figure shrink-0 text-[13px] text-ink-3">
              {chapter.variationCount ?? chapter.variations.length}
            </span>
            <CaretDown
              aria-hidden="true"
              className={cn('size-4 shrink-0 transition-transform', open && 'rotate-180')}
            />
          </>
        )}
      </SidebarMenuButton>
      {open && !collapsed ? (
        <div id={linesId}>
          <CourseNavLines
            courseId={courseId}
            chapterId={chapter.id}
            pickedLineId={pickedLineId}
            currentChapter={current}
            progress={progress}
          />
        </div>
      ) : null}
    </SidebarMenuItem>
  );
}


function CourseNavBody() {
  const nav = useCourseNav();

  
  
  
  
  const course = nav.course;
  const chapters = course && !nav.gated ? course.chapters : [];
  
  
  
  
  const exit =
    course && !nav.gated
      ? nav.chapter
        ? nav.pickedLineId
          ? {
              href: courseChapterHref(course.id, nav.chapter.id),
              label: STR.course.backToLines,
            }
          : { href: courseHref(course.id), label: STR.course.backToChapters }
        : { href: courseHref(course.id), label: STR.course.backToCourse }
      : { href: ROUTES.catalog, label: STR.catalog.backToCatalog };

  return (
    
    <div data-course-nav="" className="flex flex-col gap-1">
      <CourseNavExit href={exit.href} label={exit.label} />
      {course && chapters.length > 0 ? (
        <>
          <SidebarSeparator />
          <SidebarMenu>
            {chapters.map((chapter, index) => (
              <CourseNavChapter
                key={chapter.id}
                courseId={course.id}
                chapter={chapter}
                index={index}
                current={chapter.id === nav.chapter?.id}
                pickedLineId={nav.pickedLineId}
                progress={nav.progressByVariation}
              />
            ))}
          </SidebarMenu>
        </>
      ) : null}
    </div>
  );
}


export function CourseNavSection() {
  return <CourseNavBody />;
}
