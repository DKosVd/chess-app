import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';


const TONES = {
  field: 'border-field bg-field text-on-field',
  ink: 'border-ink bg-ink text-paper',
} as const;

export type PlateTone = keyof typeof TONES;

type PlateProps = {
  
  title: string;
  
  cipher?: string;
  
  lead?: string;
  tone?: PlateTone;
  
  aside?: ReactNode;
  className?: string;
};

export function Plate({ title, cipher, lead, tone = 'field', aside, className }: PlateProps) {
  return (
    <section
      className={cn(
        'flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-2 px-4 py-3',
        TONES[tone],
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="plate text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)] leading-[0.95] font-bold">
          {title}
        </h1>
        {lead ? (
          <p className="book mt-1.5 max-w-[64ch] text-[0.9375rem] leading-snug opacity-90">
            {lead}
          </p>
        ) : null}
      </div>

      {(aside || cipher) && (
        <div className="flex items-end gap-5">
          {aside}
          {cipher ? (
            <span className="figure text-[0.6875rem] tracking-[0.16em] uppercase opacity-75">
              {cipher}
            </span>
          ) : null}
        </div>
      )}
    </section>
  );
}
