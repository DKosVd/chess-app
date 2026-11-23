import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';


const TONES = {
  ink: 'text-ink',
  muted: 'text-ink-2',
  accent: 'text-accent-text',
  good: 'text-good-text',
  miss: 'text-miss-text',
  live: 'text-live-text',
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


export const FIGURE_CLASS = {
  
  box: 'flex flex-col gap-1',
  value: 'figure leading-none font-semibold tracking-[-0.02em]',
  label: 'text-[15px] text-ink-3',
} as const;

export const FIGURE_SIZE = SIZES;

export function Figure({ value, label, unit, tone = 'ink', size = 'md', className }: FigureProps) {
  return (
    <div className={cn(FIGURE_CLASS.box, className)}>
      <span className={cn(FIGURE_CLASS.value, SIZES[size], TONES[tone])}>
        {value}
        {unit ? <span className="ml-1 text-[15px] font-medium text-ink-3">{unit}</span> : null}
      </span>
      <span className={FIGURE_CLASS.label}>{label}</span>
    </div>
  );
}
