import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { LevelPentagonCard } from '@/features/stats/components/level-pentagon-card';
import { useHoverPopover } from '@/features/shell/hooks/use-hover-popover';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { STR } from '@/ui/strings';


export function TopLevelCounter({
  level,
  levelXp,
  levelXpToNext,
  size,
}: {
  level: number;
  levelXp: number | null;
  levelXpToNext: number | null;
  size: 'bar' | 'compact';
}) {
  const { open, setOpen, show, hide } = useHoverPopover();
  const label = fill(STR.shell.counters.level, { value: String(level) });
  const hasCard = levelXp !== null;

  const pill = cn(
    'inline-flex shrink-0 items-center rounded-full bg-accent-text font-semibold text-[color:var(--accent-on-text)] transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
    size === 'bar'
      ? 'h-7 cursor-pointer px-3.5 text-[18px]'
      : 'h-6 cursor-pointer px-2.5 text-[15px]',
  );

  if (!hasCard) {
    return (
      <span role="img" aria-label={label} title={label} className={pill}>
        {fill(STR.shell.counters.levelShort, { value: String(level) })}
      </span>
    );
  }

  return (
    <span data-level-trigger className="shrink-0" onPointerEnter={show} onPointerLeave={hide}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button type="button" aria-label={label} title={label} className={pill}>
            {fill(STR.shell.counters.levelShort, { value: String(level) })}
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={10}
          onPointerEnter={show}
          onPointerLeave={hide}
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="w-[min(380px,calc(100vw-1.5rem))] border-0 bg-transparent p-0 shadow-none"
        >
          <LevelPentagonCard level={level} levelXp={levelXp} levelXpToNext={levelXpToNext} />
        </PopoverContent>
      </Popover>
    </span>
  );
}
