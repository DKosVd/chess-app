import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { fill } from '@/features/gamification/utils/format';


export function LevelRing({
  level,
  current,
  target,
  max = false,
  className,
}: {
  level: number;
  current: number;
  target: number;
  max?: boolean;
  className?: string;
}) {
  const progress = max || target <= 0 ? 1 : Math.max(0, Math.min(1, current / target));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const aria = max
    ? STR.gamification.profile.maxLevelAria
    : fill(STR.gamification.profile.levelAria, {
        level,
        current,
        target,
      });

  return (
    <div
      role="img"
      aria-label={aria}
      className={cn('relative grid size-24 shrink-0 place-items-center', className)}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--surface-3)" strokeWidth="6" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className="transition-[stroke-dashoffset] duration-[600ms] motion-reduce:transition-none"
        />
      </svg>
      <span className="figure text-[28px] leading-none font-semibold text-ink">{level}</span>
    </div>
  );
}


export function XpBar({
  current,
  target,
  level,
  max = false,
}: {
  current: number;
  target: number;
  level: number;
  max?: boolean;
}) {
  const percent = max || target <= 0 ? 100 : Math.round((current / target) * 100);
  const label = max
    ? STR.gamification.profile.maxLevel
    : fill(STR.gamification.profile.xp, {
        xp: current,
        level: level + 1,
        left: Math.max(0, target - current),
      });

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="progressbar"
        aria-label={STR.gamification.profile.next}
        aria-valuemin={0}
        aria-valuemax={max ? 1 : target}
        aria-valuenow={max ? 1 : Math.min(current, target)}
        aria-valuetext={
          max
            ? STR.gamification.profile.maxLevel
            : fill(STR.gamification.profile.xpAria, { current, target })
        }
        className="h-2 overflow-hidden rounded-full bg-surface-3"
      >
        <span
          className="block h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-[12px] text-ink-2">{label}</p>
    </div>
  );
}


export function PebbleCounter({ amount, className }: { amount: number; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-border bg-surface-2 px-2.5 py-1',
        className,
      )}
      aria-label={`${amount} ${STR.gamification.profile.pebbles}`}
    >
      <span aria-hidden="true" className="size-3.5 rounded-full bg-gold shadow-inner" />
      <span className="figure text-[12px] font-semibold text-ink">{amount}</span>
    </span>
  );
}
