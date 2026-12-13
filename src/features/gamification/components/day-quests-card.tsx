import {
  CaretRight,
  CheckCircle,
  Lightbulb,
  PuzzlePiece,
  Sword,
  Target,
  Trophy,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingArea } from '@/components/ui/loader';
import { buttonVariants } from '@/components/ui/button';
import type { GamificationDay, QuestCode } from '@/api/gamification';
import { QUEST_KEY } from '@/features/gamification/constants';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { ThresholdBar } from '@/features/gamification/components/threshold-bar';
import { fill } from '@/features/gamification/utils/format';
import { humanizeKey } from '@/features/gamification/utils/labels';
import { questHref } from '@/features/gamification/utils/safe-href';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

const QUEST_ICON: Record<QuestCode, PhosphorIcon> = {
  PLAN: Target,
  MASTER: Trophy,
  CHALLENGE: Trophy,
  LICHESS: PuzzlePiece,
  BOTS: Sword,
  IDEA: Lightbulb,
  ANALYSIS: PuzzlePiece,
  STUDIO: PuzzlePiece,
  ROTATION: Target,
};

function questTitle(code: QuestCode): string {
  const key = QUEST_KEY[code];
  const label = key
    ? (STR.gamification.quest as Record<string, string | undefined>)[key]
    : undefined;
  
  return label ?? humanizeKey(code);
}

function QuestRow({ item }: { item: GamificationDay['items'][number] }) {
  const title = questTitle(item.code);
  const done = item.done >= item.target;
  const Icon = done ? CheckCircle : (QUEST_ICON[item.code] ?? Target);
  const aria = `${title}, ${item.done} ${STR.home.labels.of} ${item.target}, ${fill(
    STR.gamification.day.weight,
    { weight: item.weight },
  )}${done ? `, ${STR.gamification.day.done}` : ''}`;

  return (
    <li>
      <Link
        href={questHref(item)}
        aria-label={aria}
        className={cn(
          'group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
          done && 'text-ink-2',
        )}
      >
        <Icon
          aria-hidden="true"
          weight={done ? 'fill' : 'regular'}
          className={cn('size-5 shrink-0', done ? 'text-good-text' : 'text-accent-text')}
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{title}</span>
          <span className="block text-[14px] text-ink-3">
            {`${item.done} / ${item.target}`}
            {done ? ` · ${STR.gamification.day.done}` : ''}
          </span>
        </span>
        <span className="figure shrink-0 text-[14px] text-ink-2">
          {fill(STR.gamification.day.weight, { weight: item.weight })}
        </span>
        <CaretRight
          aria-hidden="true"
          className="size-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </li>
  );
}


function DayQuestsLoading({ primary }: { primary: boolean }) {
  return (
    <Card aria-busy="true" className={primary ? 'border-2 border-accent-edge' : undefined}>
      <CardContent className="min-h-44 p-4">
        <LoadingArea />
      </CardContent>
    </Card>
  );
}


export function DayQuestsCard({
  variant = 'secondary',
  showAll = false,
}: {
  variant?: 'primary' | 'secondary';
  
  showAll?: boolean;
}) {
  const query = useGamification();
  const primary = variant === 'primary';

  if (query.isLoading) return <DayQuestsLoading primary={primary} />;

  if (query.isError || !query.data) {
    return (
      <Card id="day-quests" className={primary ? 'border-2 border-accent-edge' : undefined}>
        <CardContent className="flex min-h-44 flex-col items-start justify-center gap-3 p-4">
          <p role="alert" className="text-sm text-miss-text">
            {STR.gamification.day.error}
          </p>
          <button
            type="button"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
            onClick={() => void query.refetch()}
          >
            {STR.gamification.day.retry}
          </button>
        </CardContent>
      </Card>
    );
  }

  const day = query.data.day;
  const next = day.items.find((item) => item.done < item.target);
  const left = Math.max(0, day.threshold - day.weightDone);

  if (day.items.length === 0) {
    return (
      <Card id="day-quests" className={primary ? 'border-2 border-accent-edge' : undefined}>
        <CardContent className="flex min-h-44 items-center p-4">
          <p className="text-sm text-ink-2">{STR.gamification.day.empty}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      id="day-quests"
      data-day-quests
      data-variant={variant}
      className={cn('flex flex-col', primary && 'border-2 border-accent-edge')}
    >
      <CardHeader className="gap-2 px-4 pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <CardTitle as="h2">{STR.gamification.day.title}</CardTitle>
          <span className="shrink-0 text-right text-[15px] font-semibold text-ink-2">
            {day.state === 'full'
              ? STR.gamification.day.full
              : day.state === 'closed'
                ? STR.gamification.day.closed
                : day.state === 'none'
                  ? STR.gamification.day.noProgress
                  : fill(STR.gamification.day.progress, {
                      done: Math.round(day.weightDone),
                      left,
                    })}
          </span>
        </div>
        <ThresholdBar weightDone={day.weightDone} threshold={day.threshold} />
      </CardHeader>

      <CardContent className="flex flex-col gap-2 px-2 pb-4">
        <ul className="flex flex-col" aria-label={STR.gamification.day.pointsAria}>
          {day.items.map((item) => (
            <QuestRow key={item.code} item={item} />
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-2 px-2">
          <div className="min-w-0">
            {day.state === 'full' ? (
              day.result ? (
                <p className="text-[15px] font-semibold text-good-text">
                  {fill(STR.gamification.result.pebbles, { amount: day.result.pebbles })}
                </p>
              ) : null
            ) : day.state === 'closed' ? (
              <p className="text-[15px] font-semibold text-ink">
                {STR.gamification.day.closed}
                <span className="ml-1 font-normal text-ink-2">
                  {fill(STR.gamification.day.closedHint, {
                    left: 100 - Math.round(day.weightDone),
                  })}
                </span>
              </p>
            ) : null}
          </div>
          {primary && next ? (
            <Link
              href={questHref(next)}
              className={cn(buttonVariants({ size: 'sm' }), 'shrink-0 gap-1.5')}
            >
              {STR.gamification.day.continue}
              <CaretRight aria-hidden="true" className="size-4" />
            </Link>
          ) : null}
          {showAll ? (
            <Link
              href={ROUTES.tasks}
              className="ml-auto inline-flex shrink-0 items-center gap-1 text-[15px] text-accent-text underline-offset-4 hover:underline"
            >
              {STR.gamification.day.all}
              <CaretRight aria-hidden="true" className="size-4" />
            </Link>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
