import { CaretRight, Lightbulb } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { Idea } from '@/api/catalog';
import { IDEA_DAY_MARK, IDEA_DAY_ROW, ideaHref } from '@/features/catalog/constants';
import { useIdeaOfToday } from '@/features/catalog/hooks/use-catalog-ideas';


export function IdeaOfDayRowView({ idea }: { idea: Idea }) {
  return (
    <Card className={IDEA_DAY_ROW} data-idea-day-row>
      
      <CardContent className="flex items-center gap-3 px-4 py-3">
        <span
          aria-hidden="true"
          className={cn('grid size-9 shrink-0 place-items-center rounded-lg', IDEA_DAY_MARK)}
        >
          <Lightbulb className="size-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-[11px] tracking-wide text-ink-2 uppercase">
            {STR.catalog.ideaDay.rowTitle}
          </p>
          <p
            title={idea.title}
            className="truncate text-sm leading-tight font-semibold tracking-[-0.01em] text-ink"
          >
            {idea.title}
          </p>
        </div>
        <Link
          href={ideaHref(idea.id)}
          aria-label={STR.catalog.ideaDay.open}
          title={STR.catalog.ideaDay.open}
          className={cn(buttonVariants({ variant: 'secondary', size: 'icon' }), 'size-10 shrink-0')}
        >
          <CaretRight aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}


export function IdeaOfDayRow() {
  const today = useIdeaOfToday();

  return today.idea ? <IdeaOfDayRowView idea={today.idea} /> : null;
}
