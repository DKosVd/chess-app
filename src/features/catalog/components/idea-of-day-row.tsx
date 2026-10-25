import { Lightbulb } from '@phosphor-icons/react';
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
    <Card className={IDEA_DAY_ROW}>
      <CardContent className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-5">
        
        <span
          aria-hidden="true"
          className={cn('grid size-10 shrink-0 place-items-center rounded-lg', IDEA_DAY_MARK)}
        >
          <Lightbulb className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-[13px] text-ink-2">{STR.catalog.ideaDay.rowTitle}</p>
          <p className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {idea.title}
          </p>
        </div>
        <Link
          href={ideaHref(idea.id)}
          className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'shrink-0')}
        >
          {STR.catalog.ideaDay.open}
        </Link>
      </CardContent>
    </Card>
  );
}


export function IdeaOfDayRow() {
  const today = useIdeaOfToday();

  return today.idea ? <IdeaOfDayRowView idea={today.idea} /> : null;
}
