import { CaretRight } from '@phosphor-icons/react';
import { Link } from 'wouter';
import type { ReactNode } from 'react';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import { SectionHead } from '@/components/ui/section-head';
import type { CourseChapter } from '@/api/catalog';
import { CoverImage } from './cover-image';
import {
  CARD_GRID,
  CHAPTER_COVER_BOX,
  CHAPTER_PROGRESS_BOX,
  chapterLearnedPercent,
  chapterProgressLabel,
  COURSE_CARD_TEXT_BOX,
  COURSE_CARD_TITLE_BOX,
  courseChapterHref,
} from '@/features/catalog/constants';
import { STR } from '@/ui/strings';




function ChapterLearned({ chapter }: { chapter: CourseChapter }) {
  const percent = chapterLearnedPercent(chapter);
  const label = chapterProgressLabel(chapter);
  return (
    <div className="flex flex-col gap-1">
      <p className="text-[13px] font-medium text-ink-2">{label}</p>
      {percent === null ? null : (
        <Meter percent={percent} label={label} showValue={false} className={CHAPTER_PROGRESS_BOX} />
      )}
    </div>
  );
}


function CourseChapterCard({ courseId, chapter }: { courseId: string; chapter: CourseChapter }) {
  return (
    <li className="min-w-0">
      <Link
        href={courseChapterHref(courseId, chapter.id)}
        aria-label={`${STR.course.openChapter}: ${chapter.title}`}
        className="block h-full rounded-md"
      >
        
        <Card className="flex h-full flex-col overflow-hidden rounded-md transition-colors hover:border-border-strong sm:flex-row">
          <CoverImage owner={chapter} reserve square flush className={CHAPTER_COVER_BOX} />
          
          <div className="flex min-w-0 flex-1 flex-col gap-1 px-2.5 py-2">
            
            <CardTitle as="h3" className={COURSE_CARD_TITLE_BOX}>
              {chapter.title}
            </CardTitle>
            {chapter.description ? (
              <CardDescription className={COURSE_CARD_TEXT_BOX}>
                {chapter.description}
              </CardDescription>
            ) : null}
            <ChapterLearned chapter={chapter} />
            
            <span className="mt-0.5 flex items-center gap-1 text-[13px] font-medium text-accent-text">
              {STR.course.openChapter}
              <CaretRight aria-hidden="true" className="size-4" />
            </span>
          </div>
        </Card>
      </Link>
    </li>
  );
}


export function CourseChapters({
  courseId,
  chapters,
  action,
}: {
  courseId: string;
  chapters: readonly CourseChapter[];
  
  action?: ReactNode;
}) {
  if (chapters.length === 0) {
    return <p className="text-sm text-ink-2">{STR.course.emptyChapters}</p>;
  }

  return (
    <section className="flex flex-col gap-3">
      <SectionHead title={STR.course.chaptersLabel} action={action} />
      <ul className={CARD_GRID}>
        {chapters.map((chapter) => (
          <CourseChapterCard key={chapter.id} courseId={courseId} chapter={chapter} />
        ))}
      </ul>
    </section>
  );
}
