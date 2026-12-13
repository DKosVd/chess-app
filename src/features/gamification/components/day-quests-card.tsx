import {
  Lightbulb,
  PuzzlePiece,
  Sword,
  Target,
  Trophy,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { LoadingArea } from '@/components/ui/loader';
import type { GamificationDay, QuestCode } from '@/api/gamification';
import { QUEST_KEY } from '@/features/gamification/constants';
import { QuestChestIcon } from '@/features/gamification/components/quest-icons';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { useQuestTimeLabel } from '@/features/gamification/hooks/use-quest-time-label';
import { fill } from '@/features/gamification/utils/format';
import { humanizeKey } from '@/features/gamification/utils/labels';
import { questHref } from '@/features/gamification/utils/safe-href';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';

type QuestItem = GamificationDay['items'][number];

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


const SEGMENTS = 5;

function questTitle(code: QuestCode): string {
  const key = QUEST_KEY[code];
  const label = key
    ? (STR.gamification.quest as Record<string, string | undefined>)[key]
    : undefined;
  
  return label ?? humanizeKey(code);
}


function QuestSegments({ done, target }: { done: number; target: number }) {
  const filled =
    target > 0 && done > 0
      ? Math.min(SEGMENTS, Math.max(1, Math.round((done / target) * SEGMENTS)))
      : 0;

  return (
    <span aria-hidden="true" className="grid min-w-0 flex-1 grid-cols-5 gap-0.5">
      {Array.from({ length: SEGMENTS }, (_, index) => (
        <span
          key={index}
          className={cn('h-2 rounded-full', index < filled ? 'bg-accent' : 'bg-surface-3')}
        />
      ))}
    </span>
  );
}


function QuestRewardTile({ item }: { item: QuestItem }) {
  const challenge = item.code === 'CHALLENGE';
  const Icon = QUEST_ICON[item.code] ?? Target;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-[60px] shrink-0 flex-col items-center justify-center gap-1 rounded-lg',
        challenge ? 'bg-accent-soft' : 'bg-good-soft',
      )}
    >
      {challenge ? (
        <QuestChestIcon className="h-6 w-8" />
      ) : (
        <Icon weight="fill" className="size-6 text-good-text" />
      )}
      <span
        className={cn(
          'figure text-[15px] leading-none font-semibold',
          challenge ? 'text-accent-text' : 'text-good-text',
        )}
      >
        {fill(STR.gamification.day.weight, { weight: item.weight })}
      </span>
    </span>
  );
}


function QuestRow({ item, dayDate }: { item: QuestItem; dayDate: string }) {
  const title = questTitle(item.code);
  const time = useQuestTimeLabel(dayDate);
  const done = item.done >= item.target;
  const aria = [
    title,
    `${item.done} ${STR.home.labels.of} ${item.target}`,
    fill(STR.gamification.day.weightAria, { weight: item.weight }),
    time,
    done ? STR.gamification.day.done : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <li>
      <Link
        href={questHref(item)}
        aria-label={aria}
        className="group flex items-center gap-[15px] rounded-xl bg-surface-2 px-[15px] py-[10px] transition-colors hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] leading-4 font-semibold text-ink-2">
            {item.code === 'CHALLENGE' ? STR.gamification.day.challengeLabel : time}
          </span>
          <span className="mt-[3px] block truncate text-[18px] leading-[1.2] font-semibold text-ink">
            {title}
          </span>
          <span className="mt-2 flex items-center gap-2">
            <QuestSegments done={item.done} target={item.target} />
            <span className="figure shrink-0 text-[15px] leading-4 font-semibold text-ink-2">
              {`${item.done}/${item.target}`}
            </span>
          </span>
        </span>
        <QuestRewardTile item={item} />
      </Link>
    </li>
  );
}


function DayQuestsLoading() {
  return (
    <section
      aria-busy="true"
      className="flex min-h-44 items-center justify-center rounded-card bg-surface p-[30px]"
    >
      <LoadingArea />
    </section>
  );
}


export function DayQuestsCard({ variant = 'secondary' }: { variant?: 'primary' | 'secondary' }) {
  const query = useGamification();

  if (query.isLoading) return <DayQuestsLoading />;

  if (query.isError || !query.data) {
    return (
      <section
        id="day-quests"
        className="flex min-h-44 flex-col items-start justify-center gap-3 rounded-card bg-surface p-[30px]"
      >
        <p role="alert" className="text-[15px] text-miss-text">
          {STR.gamification.day.error}
        </p>
        <button
          type="button"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
          onClick={() => void query.refetch()}
        >
          {STR.gamification.day.retry}
        </button>
      </section>
    );
  }

  const day = query.data.day;
  const main = day.items.filter((item) => item.code !== 'CHALLENGE');
  const other = day.items.filter((item) => item.code === 'CHALLENGE');

  return (
    <section
      id="day-quests"
      data-day-quests
      data-variant={variant}
      data-state={day.state}
      className="flex flex-col rounded-card bg-surface p-[30px]"
    >
      <header>
        <h2 className="text-[24px] leading-none font-bold text-ink">
          {STR.gamification.day.title}
        </h2>
        <p className="mt-2 text-[18px] leading-[1.3] font-medium text-ink-2">
          {STR.gamification.day.subtitle}
        </p>
      </header>

      {main.length + other.length === 0 ? (
        <p className="mt-4 text-[15px] text-ink-2">{STR.gamification.day.empty}</p>
      ) : (
        <>
          {main.length > 0 ? (
            <ul
              aria-label={STR.gamification.day.pointsAria}
              className="mt-[15px] flex flex-col gap-[10px]"
            >
              {main.map((item) => (
                <QuestRow key={item.id ?? item.code} item={item} dayDate={day.date} />
              ))}
            </ul>
          ) : null}

          {other.length > 0 ? (
            <>
              <h3 className="mt-[25px] text-[24px] leading-none font-bold text-ink">
                {STR.gamification.day.otherTitle}
              </h3>
              <ul className="mt-[15px] flex flex-col gap-[10px]">
                {other.map((item) => (
                  <QuestRow key={item.id ?? item.code} item={item} dayDate={day.date} />
                ))}
              </ul>
            </>
          ) : null}
        </>
      )}
    </section>
  );
}
