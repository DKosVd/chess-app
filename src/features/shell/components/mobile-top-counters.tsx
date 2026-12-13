import {
  Diamond,
  Flame,
  Star,
  Target,
  TrendUp,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import { fill } from '@/lib/fill';
import { STR } from '@/ui/strings';
import { useTopCounters } from '@/features/shell/hooks/use-top-counters';


function Counter({
  icon: Icon,
  label,
  value,
}: {
  icon: PhosphorIcon;
  label: string;
  value: string;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink"
    >
      <Icon aria-hidden="true" className="size-3.5 text-ink-3" />
      <span className="figure">{value}</span>
    </span>
  );
}


export function MobileTopCounters() {
  const { level, streak, rating, questsDone, questsTotal, pebbles } = useTopCounters();
  const hasAny = [level, streak, rating, questsTotal, pebbles].some((value) => value !== null);

  if (!hasAny) return null;

  return (
    <div data-top-counters className="flex min-w-0 items-center gap-2 overflow-hidden">
      {level === null ? null : (
        <Counter
          icon={Star}
          value={String(level)}
          label={fill(STR.shell.counters.level, { value: String(level) })}
        />
      )}
      {streak === null ? null : (
        <Counter
          icon={Flame}
          value={String(streak)}
          label={fill(STR.shell.counters.streak, { value: String(streak) })}
        />
      )}
      {rating === null ? null : (
        <Counter
          icon={TrendUp}
          value={String(rating)}
          label={fill(STR.shell.counters.rating, { value: String(rating) })}
        />
      )}
      {questsDone === null || questsTotal === null ? null : (
        <Counter
          icon={Target}
          value={`${questsDone}/${questsTotal}`}
          label={fill(STR.shell.counters.tasks, {
            done: String(questsDone),
            total: String(questsTotal),
          })}
        />
      )}
      {pebbles === null ? null : (
        <Counter
          icon={Diamond}
          value={String(pebbles)}
          label={fill(STR.shell.counters.pebbles, { value: String(pebbles) })}
        />
      )}
    </div>
  );
}
