import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';


const TONES = {
  ink: 'text-ink',
  accent: 'text-accent',
  good: 'text-good',
  miss: 'text-miss',
  live: 'text-live',
} as const;

export type FigureTone = keyof typeof TONES;

type FigureProps = {
  
  value: ReactNode;
  
  label: string;
  
  unit?: string;
  tone?: FigureTone;
  
  size?: 'md' | 'lg';
  className?: string;
};

const SIZES = {
  md: 'text-[1.375rem]',
  lg: 'text-[1.75rem]',
} as const;

export function Figure({ value, label, unit, tone = 'ink', size = 'md', className }: FigureProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span
        className={cn(
          'figure leading-none font-semibold tracking-[-0.02em]',
          SIZES[size],
          TONES[tone],
        )}
      >
        {value}
        {unit ? <span className="ml-1 text-[13px] font-medium text-ink-3">{unit}</span> : null}
      </span>
      <span className="text-[13px] text-ink-3">{label}</span>
    </div>
  );
}
