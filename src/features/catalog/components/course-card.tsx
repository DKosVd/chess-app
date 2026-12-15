import { Check, Clock, GridFour, UserCircle } from '@phosphor-icons/react';
import { memo } from 'react';
import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Card, CARD_HOVER, CardDescription, CardTitle } from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import type { CourseCard } from '@/api/catalog';
import { CoverImage } from '@/features/catalog/components/cover-image';
import { CourseColorGlyph } from '@/features/catalog/components/course-color-glyph';
import {
  COURSE_CARD_COVER_BOX,
  COURSE_CARD_TEXT_BOX,
  COURSE_CARD_TITLE_BOX,
  COURSE_META_CHIP,
  courseColorLabel,
  courseHref,
  courseIsLearned,
  courseKindLabel,
} from '@/features/catalog/constants';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { formatPriceCents } from '@/lib/format-price';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';


export const CourseCardItem = memo(function CourseCardItem({ course }: { course: CourseCard }) {
  const kindLabel = courseKindLabel(course.kind);
  const colorLabel = courseColorLabel(course.color);
  
  
  const percent = Math.min(100, Math.max(0, Math.floor(course.progressPercent)));
  const learned = courseIsLearned(percent);
  const minutes = `${course.estimatedMinutes} ${STR.catalog.card.minutes}`;
  const variations = `${course.variationCount} ${pluralForm(
    course.variationCount,
    STR.catalog.card.variationsForms,
  )}`;
  
  
  
  
  const price = formatPriceCents(course.priceCents);

  return (
    <Link
      href={courseHref(course.id)}
      aria-label={
        price
          ? `${STR.catalog.card.open}: ${course.title} — ${price}`
          : `${STR.catalog.card.open}: ${course.title}`
      }
      className="group flex h-full rounded-card"
    >
      <Card
        className={cn(
          
          
          
          'flex h-full w-full flex-col overflow-hidden p-2.5 sm:flex-row sm:gap-5',
          
          
          
          CARD_HOVER,
          'group-focus-visible:ring-2 group-focus-visible:ring-accent-edge',
        )}
      >
        
        <CoverImage owner={course} reserve inset className={COURSE_CARD_COVER_BOX} />
        <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:py-2.5 sm:pr-5 sm:pl-0">
          
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              
              <Badge
                variant="accent"
                className="h-7.5 min-w-0 truncate px-4 text-[16px]"
                title={kindLabel}
              >
                {kindLabel}
              </Badge>
              
              {course.premium ? (
                <Badge variant="premium" size="sm" className="shrink-0">
                  {STR.catalog.card.premium}
                </Badge>
              ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              
              {price ? (
                <span className="figure text-[15px] font-semibold text-ink">{price}</span>
              ) : null}
              
              <span
                title={colorLabel}
                className="grid size-7.5 shrink-0 place-items-center rounded-full bg-surface-2"
              >
                <CourseColorGlyph color={course.color} className="size-4.5" />
              </span>
            </div>
          </div>
          
          <CardTitle as="h3" className={cn('mt-3.5', COURSE_CARD_TITLE_BOX)}>
            {course.title}
          </CardTitle>
          <CardDescription className={cn('mt-2', COURSE_CARD_TEXT_BOX)}>
            {course.description}
          </CardDescription>

          
          <ul className="mt-3 flex flex-nowrap items-center gap-1.75 overflow-hidden">
            <li className={cn(COURSE_META_CHIP, 'min-w-0')} title={STR.catalog.card.by}>
              <UserCircle aria-hidden="true" className="size-4 shrink-0" />
              <span className="min-w-0 truncate">{course.authorName}</span>
            </li>
            <li className={cn(COURSE_META_CHIP, 'shrink-0')}>
              <Clock aria-hidden="true" className="size-4 shrink-0" />
              <span className="shrink-0">{minutes}</span>
            </li>
            <li className={cn(COURSE_META_CHIP, 'shrink-0')}>
              <GridFour aria-hidden="true" className="size-4 shrink-0" />
              <span className="shrink-0">{variations}</span>
            </li>
          </ul>

          
          <div className="mt-auto flex flex-col gap-1.5 pt-4">
            {learned ? (
              <span className="flex items-center justify-center gap-1.5 text-[14px] leading-none font-semibold text-good-text">
                <Check aria-hidden="true" className="size-4 shrink-0" />
                {STR.catalog.card.learned}
              </span>
            ) : (
              <>
                <span className="text-center text-[14px] leading-none font-semibold text-accent">
                  {fill(STR.catalog.card.progressPercent, { percent: String(percent) })}
                </span>
                <Meter
                  percent={percent}
                  size="md"
                  showValue={false}
                  label={STR.catalog.card.progressAria}
                />
              </>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
});
