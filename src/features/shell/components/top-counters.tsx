import type { SVGProps } from 'react';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { STR } from '@/ui/strings';
import { useTopCounters } from '@/features/shell/hooks/use-top-counters';
import { TopLevelCounter } from '@/features/shell/components/top-level-counter';
import {
  TopChecklistIcon,
  TopCoinIcon,
  TopDiamondIcon,
  TopFireIcon,
} from '@/features/shell/components/top-bar-icons';


type CounterSize = 'bar' | 'compact';

const SIZE: Record<CounterSize, { text: string; icon: string; gap: string; chip: string }> = {
  bar: { text: 'text-[18px]', icon: 'size-6', gap: 'gap-[15px]', chip: 'gap-0.5' },
  compact: { text: 'text-[15px]', icon: 'size-5', gap: 'gap-2', chip: 'gap-0.5' },
};


function Counter({
  icon: Icon,
  label,
  value,
  size,
}: {
  icon: (props: SVGProps<SVGSVGElement>) => React.ReactElement;
  label: string;
  value: string;
  size: CounterSize;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center font-semibold text-ink',
        SIZE[size].text,
        SIZE[size].chip,
      )}
    >
      <Icon aria-hidden="true" className={cn('shrink-0', SIZE[size].icon)} />
      <span className="figure">{value}</span>
    </span>
  );
}


export function TopCounters({ size = 'bar' }: { size?: CounterSize }) {
  const { level, levelXp, levelXpToNext, streak, rating, questsDone, questsTotal, pebbles } =
    useTopCounters();
  const hasAny = [level, streak, rating, questsTotal, pebbles].some((value) => value !== null);

  if (!hasAny) return null;

  return (
    <div
      data-top-counters
      className={cn('flex min-w-0 items-center overflow-hidden', SIZE[size].gap)}
    >
      
      {level === null ? null : (
        <TopLevelCounter
          level={level}
          levelXp={levelXp}
          levelXpToNext={levelXpToNext}
          size={size}
        />
      )}
      {streak === null ? null : (
        <Counter
          icon={TopFireIcon}
          value={String(streak)}
          size={size}
          label={fill(STR.shell.counters.streak, { value: String(streak) })}
        />
      )}
      {rating === null ? null : (
        <Counter
          icon={TopDiamondIcon}
          value={String(rating)}
          size={size}
          label={fill(STR.shell.counters.rating, { value: String(rating) })}
        />
      )}
      {questsDone === null || questsTotal === null ? null : (
        <Counter
          icon={TopChecklistIcon}
          value={`${questsDone}/${questsTotal}`}
          size={size}
          label={fill(STR.shell.counters.tasks, {
            done: String(questsDone),
            total: String(questsTotal),
          })}
        />
      )}
      {pebbles === null ? null : (
        <Counter
          icon={TopCoinIcon}
          value={String(pebbles)}
          size={size}
          label={fill(STR.shell.counters.pebbles, { value: String(pebbles) })}
        />
      )}
    </div>
  );
}
