import { Link } from 'wouter';
import { ChevronRight } from 'lucide-react';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import { SectionHead } from '@/components/ui/section-head';
import type { CourseChapter } from '@/api/catalog';
import { CoverImage } from './cover-image';
import {
  CARD_GRID,
  CHAPTER_COVER_BOX,
  chapterLearnedPercent,
  chapterProgressLabel,
  COURSE_CARD_TEXT_BOX,
  COURSE_CARD_TITLE_BOX,
  courseChapterHref,
} from '@/features/catalog/constants';
import { STR } from '@/ui/strings';




function ChapterLearned({ chapter }: { chapter: CourseChapter }) {
  const percent = chapterLearnedPercent(chapter);
  return (
    <div className="mt-1.5 flex flex-col gap-1">
      <p className="text-[13px] font-medium text-ink-2">{chapterProgressLabel(chapter)}</p>
      {percent === null ? null : (
        <Meter percent={percent} label={chapterProgressLabel(chapter)} showValue={false} />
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
        /* На узком экране — колонка, с `sm` — прежняя горизонтальная карточка: пропорция 1:1
        держится всегда, а место под неё ищется раскладкой */
        <Card className="flex h-full flex-col overflow-hidden rounded-md transition-colors hover:border-border-strong sm:flex-row">
          <CoverImage owner={chapter} reserve square flush className={CHAPTER_COVER_BOX} />
          
          <div className="flex min-w-0 flex-1 items-start gap-3 px-3 py-2.5">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              
              <CardTitle as="h3" className={COURSE_CARD_TITLE_BOX}>
                {chapter.title}
              </CardTitle>
              {chapter.description ? (
                <CardDescription className={COURSE_CARD_TEXT_BOX}>
                  {chapter.description}
                </CardDescription>
              ) : null}
              
              <ChapterLearned chapter={chapter} />
            </div>
            
            <span className="flex shrink-0 items-center gap-1 text-[13px] font-medium text-accent-text">
              {STR.course.openChapter}
              <ChevronRight aria-hidden="true" className="size-4" />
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
}: {
  courseId: string;
  chapters: readonly CourseChapter[];
}) {
  if (chapters.length === 0) {
    return <p className="text-sm text-ink-2">{STR.course.emptyChapters}</p>;
  }

  return (
    <section className="flex flex-col gap-3">
      <SectionHead title={STR.course.chaptersLabel} />
      <ul className={CARD_GRID}>
        {chapters.map((chapter) => (
          <CourseChapterCard key={chapter.id} courseId={courseId} chapter={chapter} />
        ))}
      </ul>
    </section>
  );
}
