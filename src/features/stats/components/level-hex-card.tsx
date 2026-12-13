import { CrownIcon } from '@/features/shell/components/home-card-icons';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const HEX = '[clip-path:polygon(50%_0,100%_26%,100%_74%,50%_100%,0_74%,0_26%)]';


const SIZE = [88, 74, 69] as const;

export function LevelHexCard({
  level,
  levelXp,
  levelXpToNext,
}: {
  level: number;
  
  levelXp: number;
  
  levelXpToNext: number | null;
}) {
  const window = [level - 2, level - 1, level, level + 1, level + 2].map((value) =>
    Math.max(1, value),
  );
  const percent =
    levelXpToNext && levelXpToNext > 0
      ? Math.min(100, Math.max(0, Math.round((levelXp / levelXpToNext) * 100)))
      : 100;

  return (
    <section data-level-card className="flex flex-col gap-4 rounded-card bg-surface p-[30px]">
      <h2 className="text-[22px] leading-tight font-bold text-ink">
        {STR.home.levelOf.replace('{level}', String(level))}
      </h2>

      <ol className="flex items-center justify-center gap-2">
        {window.map((value, index) => {
          const current = value === level;
          const distance = Math.abs(index - 2);
          return (
            <li
              key={`${value}-${index}`}
              aria-current={current ? 'step' : undefined}
              aria-label={STR.home.levelHexAria.replace('{level}', String(value))}
              className={cn(
                'grid shrink-0 place-items-center font-semibold',
                HEX,
                current
                  ? 'bg-gradient-to-b from-[color-mix(in_srgb,var(--good)_42%,black)] to-[color-mix(in_srgb,var(--good)_22%,black)] text-accent'
                  : 'bg-gradient-to-b from-surface-3 to-surface-2 text-ink-2',
              )}
              style={{ width: SIZE[distance], height: SIZE[distance] }}
            >
              <span className="flex flex-col items-center">
                {current ? <CrownIcon aria-hidden="true" className="mb-1 size-6" /> : null}
                <span
                  className={
                    current ? 'figure text-[32px] leading-none' : 'figure text-[24px] leading-none'
                  }
                >
                  {value}
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="flex items-center gap-3">
        <span className="shrink-0 rounded-full bg-surface-3 px-2.5 py-1 text-[15px] leading-none font-semibold text-ink">
          {STR.home.levelShort.replace('{level}', String(level))}
        </span>
        <span
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={STR.home.levelXpAria}
          className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-2"
        >
          <span className="block h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
        </span>
        <span className="shrink-0 rounded-full bg-surface-3 px-2.5 py-1 text-[15px] leading-none font-semibold text-ink">
          {STR.home.levelShort.replace('{level}', String(level + 1))}
        </span>
      </div>

      <p className="text-center text-[15px] leading-none font-semibold text-ink-2">
        {STR.home.levelXpOf
          .replace('{xp}', String(levelXp))
          .replace('{next}', String(levelXpToNext ?? levelXp))}
      </p>
    </section>
  );
}
