import { CaretRight } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { CARD_HOVER } from '@/components/ui/card';
import type { CourseVariation, VariationProgress } from '@/api/catalog';
import { courseLineHref } from '@/features/catalog/constants';
import { lineKindOf } from '@/features/catalog/utils/line-kind';
import { lineText } from '@/features/catalog/utils/course-line';
import { splitLineTitle } from '@/features/catalog/utils/line-title';
import { STR } from '@/ui/strings';




function CourseChapterLine({
  courseId,
  chapterId,
  variation,
  progress,
}: {
  courseId: string;
  chapterId: string;
  variation: CourseVariation;
  progress: VariationProgress | undefined;
}) {
  const trained = (progress?.trainedCount ?? 0) > 0;
  const { title, subtitle } = splitLineTitle(variation.title);
  const kind = lineKindOf(variation);

  return (
    <li>
      
      <Link
        href={courseLineHref(courseId, chapterId, variation.id)}
        className={`flex items-center justify-between gap-3 rounded-md bg-surface px-3 py-2.5 shadow-[var(--shadow-1)] ${CARD_HOVER}`}
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-medium text-ink">{title}</span>
          
          <span className="line-clamp-2 font-mono text-[15px] text-ink-2">
            {subtitle ?? lineText(variation.pgn)}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          
          
          {kind === 'theoretic' ? (
            <Badge variant="neutral" size="sm">
              {STR.trainer.theoryBadge}
            </Badge>
          ) : kind === 'exercise' ? (
            <Badge variant="info" size="sm">
              {STR.trainer.exerciseBadge}
            </Badge>
          ) : null}
          {variation.learned ? (
            <Badge variant="success" size="sm">
              {STR.catalog.card.learned}
            </Badge>
          ) : null}
          
          {trained ? (
            <Badge variant="success" size="sm">
              {STR.course.statusTrained}
              {progress ? ` · ${progress.trainedCount}` : ''}
            </Badge>
          ) : null}
          
          <span className="flex items-center gap-1 text-[15px] font-medium text-accent-text">
            {STR.course.learn}
            <CaretRight aria-hidden="true" className="size-4" />
          </span>
        </span>
      </Link>
    </li>
  );
}


export function CourseChapterLines({
  courseId,
  chapterId,
  variations,
  progress,
}: {
  courseId: string;
  chapterId: string;
  variations: readonly CourseVariation[];
  
  progress: Record<string, VariationProgress>;
}) {
  return (
    <section className="flex flex-col gap-3">
      
      <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
        {STR.course.linesLabel}
      </h2>
      <ul className="flex flex-col gap-2">
        {variations.map((variation) => (
          <CourseChapterLine
            key={variation.id}
            courseId={courseId}
            chapterId={chapterId}
            variation={variation}
            progress={progress[variation.id]}
          />
        ))}
      </ul>
    </section>
  );
}
