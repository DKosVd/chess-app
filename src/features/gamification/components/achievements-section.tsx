import { LockSimple, Trophy } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import type { Achievement } from '@/api/gamification';
import { useAchievements } from '@/features/gamification/hooks/use-gamification';
import {
  useAchievementFilter,
  type AchievementFilter,
} from '@/features/gamification/hooks/use-achievement-filter';
import { fill } from '@/features/gamification/utils/format';
import { achievementColor, achievementTitle } from '@/features/gamification/utils/labels';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';

const FILTERS: { id: AchievementFilter; label: string }[] = [
  { id: 'all', label: STR.gamification.ach.filterAll },
  { id: 'close', label: STR.gamification.ach.filterClose },
  { id: 'unlocked', label: STR.gamification.ach.filterUnlocked },
];

function AchievementCard({ item }: { item: Achievement }) {
  const title = achievementTitle(item);
  const color = achievementColor(item);
  const percent = item.unlocked
    ? 100
    : Math.min(100, Math.round((item.done / Math.max(1, item.target)) * 100));
  const aria = fill(STR.gamification.ach.cardAria, {
    title,
    done: item.done,
    target: item.target,
    xp: item.xp,
    pebbles: item.pebbles,
  });

  return (
    <article
      data-achievement={item.code}
      aria-label={aria}
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-1)]',
        item.unlocked && 'border-good-edge/50',
      )}
    >
      <div className="flex items-start gap-3">
        
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-lg"
          style={{ backgroundColor: color }}
        >
          {item.unlocked ? (
            <Trophy className="size-5 text-surface" weight="fill" />
          ) : (
            <LockSimple className="size-4 text-surface/80" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-ink">{title}</h3>
          {item.description ? (
            <p className="line-clamp-2 text-[14px] text-ink-2">{item.description}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[14px] text-ink-2">
          <span>
            {fill(STR.gamification.ach.progress, {
              done: item.done,
              target: item.target,
            })}
          </span>
          <span>{item.unlocked ? STR.gamification.ach.unlocked : `${percent}%`}</span>
        </div>
        <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-surface-3">
          <span
            className={cn(
              'block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none',
              item.unlocked ? 'bg-good' : 'bg-accent',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <p className="text-[14px] text-ink-3">
        {fill(STR.gamification.ach.reward, { xp: item.xp, pebbles: item.pebbles })}
      </p>
    </article>
  );
}


export function AchievementsSection() {
  const query = useAchievements();
  const { filter, setFilter, visible } = useAchievementFilter(query.data?.items);

  return (
    <Card data-achievements>
      <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle as="h2">{STR.gamification.profile.achievements}</CardTitle>
          {query.data ? (
            <p className="mt-1 text-[15px] text-ink-2">
              {fill(STR.gamification.ach.count, {
                unlocked: query.data.unlockedCount,
                total: query.data.totalCount,
              })}
            </p>
          ) : null}
        </div>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={STR.gamification.profile.achievements}
        >
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(
                'rounded-full border px-3 py-1 text-[14px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
                filter === item.id
                  ? 'border-accent-edge bg-accent-soft text-accent-text'
                  : 'border-border bg-surface-2 text-ink-2 hover:text-ink',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {query.isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-busy="true">
            <span className="h-40 animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none" />
            <span className="h-40 animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none" />
          </div>
        ) : query.isError ? (
          <div className="flex flex-col items-start gap-3">
            <p role="alert" className="text-sm text-miss-text">
              {STR.gamification.error.title}
            </p>
            <button
              type="button"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
              onClick={() => void query.refetch()}
            >
              {STR.gamification.day.retry}
            </button>
          </div>
        ) : visible.length === 0 ? (
          <p className="text-sm text-ink-2">{STR.gamification.ach.empty}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visible.map((item) => (
              <AchievementCard key={item.code} item={item} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
