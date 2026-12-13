import { useId } from 'react';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { fill } from '@/features/gamification/utils/format';


const PENTAGON =
  'M31.2479 2.68153C36.1685 -0.893489 42.8315 -0.89349 47.7521 2.68153L73.2118 21.1791C78.1324 24.7541 80.1914 31.091 78.3119 36.8755L68.5871 66.8052C66.7076 72.5897 61.3172 76.5062 55.235 76.5062H23.765C17.6828 76.5062 12.2924 72.5898 10.4129 66.8052L0.688102 36.8755C-1.1914 31.091 0.867577 24.7541 5.78817 21.1791L31.2479 2.68153Z';

type Tone = 'past-a' | 'past-b' | 'now' | 'next';


const TONE: Record<Tone, { text: string; from: string; to: string }> = {
  'past-a': {
    text: 'text-miss-text',
    from: 'color-mix(in srgb, var(--miss-text) 30%, var(--surface))',
    to: 'color-mix(in srgb, var(--miss-text) 18%, var(--bg))',
  },
  'past-b': {
    text: 'text-accent-text',
    from: 'color-mix(in srgb, var(--accent-text) 32%, var(--surface))',
    to: 'color-mix(in srgb, var(--accent-text) 18%, var(--bg))',
  },
  now: {
    
    
    text: 'text-good-text',
    from: 'color-mix(in srgb, var(--accent) 34%, var(--surface))',
    to: 'color-mix(in srgb, var(--accent) 20%, var(--bg))',
  },
  next: {
    text: 'text-ink-2',
    from: 'color-mix(in srgb, var(--ink-2) 14%, var(--surface))',
    to: 'color-mix(in srgb, var(--ink-2) 8%, var(--bg))',
  },
};


function Wings() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 114 27"
      className="absolute top-[52%] left-1/2 w-[112%] -translate-x-1/2 -translate-y-1/2 text-accent opacity-90"
      fill="currentColor"
    >
      <path d="M39.3447 14.7543V23.9757C32.3817 25.9002 25.1992 26.9168 17.9756 27.0003C4.72137 26.4839 2.45905 19.6724 2.45905 19.6724L12.2952 17.2133L5.43449 15.0248C3.80389 14.2025 2.43292 12.9447 1.47365 11.3908C0.514382 9.83683 0.00430484 8.04755 0 6.22138V0C0 0 24.5905 14.7543 39.3447 14.7543ZM110.657 19.6724C110.657 19.6724 108.395 26.4839 95.1405 27.0003C87.9169 26.9168 80.7344 25.9002 73.7714 23.9757V14.7543C88.5256 14.7543 113.116 0 113.116 0V6.22138C113.112 8.04755 112.602 9.83683 111.642 11.3908C110.683 12.9447 109.312 14.2025 107.682 15.0248L100.821 17.2133L110.657 19.6724Z" />
    </svg>
  );
}

function Crown() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 35 24"
      className="absolute top-[-2%] left-1/2 w-[40%] -translate-x-1/2 text-accent"
      fill="currentColor"
    >
      <path d="M34.4615 14.7692V24C21.7108 20.3815 17.2308 14.7692 17.2308 14.7692C17.2308 14.7692 12.7508 20.3815 0 24V3.07692L10.3385 9.84615L17.2308 0L24.1231 9.84615L34.4615 3.07692V14.7692Z" />
    </svg>
  );
}

function LevelPentagon({
  level,
  tone,
  rotate,
  isCurrent,
}: {
  level: number;
  tone: Tone;
  rotate: number;
  isCurrent: boolean;
}) {
  const id = useId();
  const palette = TONE[tone];

  return (
    <div
      data-level-step={level}
      data-level-current={isCurrent ? '' : undefined}
      className="relative w-full"
      style={{ aspectRatio: '79 / 81' }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 79 81"
        className={cn('absolute inset-0 size-full', palette.text)}
        style={{ rotate: `${rotate}deg` }}
      >
        <defs>
          <linearGradient id={id} x1="38.5" y1="88" x2="27" y2="-2" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={palette.from} />
            <stop offset="1" stopColor={palette.to} />
          </linearGradient>
        </defs>
        <path d={PENTAGON} fill={`url(#${id})`} />
      </svg>
      {isCurrent ? (
        <>
          <Wings />
          <Crown />
        </>
      ) : null}
      <span
        aria-hidden="true"
        className={cn(
          'figure absolute inset-0 grid place-items-center pt-1 text-[24px] leading-none font-semibold',
          palette.text,
        )}
      >
        {level}
      </span>
    </div>
  );
}


export function LevelPentagonCard({
  level,
  levelXp,
  levelXpToNext,
}: {
  level: number;
  levelXp: number;
  levelXpToNext: number | null;
}) {
  const levels = [-2, -1, 0, 1, 2].map((offset) => Math.max(1, level + offset));
  const percent = levelXpToNext ? Math.min(100, Math.round((levelXp / levelXpToNext) * 100)) : 100;
  
  
  const toneOf = (value: number, index: number): Tone => {
    if (value === level) return 'now';
    if (value > level) return 'next';
    return index % 2 === 0 ? 'past-a' : 'past-b';
  };

  return (
    <section
      aria-labelledby="level-card-title"
      data-level-card
      className="flex flex-col items-center rounded-card bg-surface px-3 pt-[15px] pb-5"
    >
      <ul className="flex w-full items-end justify-center gap-0">
        {levels.map((value, index) => {
          const isCurrent = value === level;
          
          
          const width = isCurrent ? 21 : index === 0 || index === 4 ? 18 : 16.5;
          const rotate = [-16, -8, 0, 8, 16][index] ?? 0;

          return (
            <li
              key={`${value}-${index}`}
              className={cn('relative shrink-0', isCurrent ? 'z-10' : 'z-0')}
              style={{
                width: `${width}%`,
                marginInline: isCurrent ? '-1.4%' : '-0.7%',
                
                marginTop: [30, 12, 0, 12, 30][index],
              }}
            >
              <LevelPentagon
                level={value}
                tone={toneOf(value, index)}
                rotate={rotate}
                isCurrent={isCurrent}
              />
            </li>
          );
        })}
      </ul>

      <h2 id="level-card-title" className="mt-2 text-[22px] leading-[1.2] font-bold text-ink">
        {fill(STR.home.levelOf, { level })}
      </h2>

      <div className="mt-3 flex w-full max-w-[326px] items-center justify-between gap-2">
        <span className="figure shrink-0 rounded-full bg-surface-3 px-3 py-[3px] text-[15px] leading-4 font-semibold text-ink">
          {fill(STR.home.levelShort, { level })}
        </span>
        <span
          role="progressbar"
          aria-label={STR.home.levelXpAria}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-2"
        >
          <span className="block h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
        </span>
        <span className="figure shrink-0 rounded-full bg-surface-3 px-3 py-[3px] text-[15px] leading-4 font-semibold text-ink">
          {fill(STR.home.levelShort, { level: level + 1 })}
        </span>
      </div>

      <p className="figure mt-2 text-[15px] leading-4 font-semibold text-ink-2">
        {fill(STR.home.levelXpOf, { xp: levelXp, next: levelXpToNext ?? levelXp })}
      </p>
    </section>
  );
}
