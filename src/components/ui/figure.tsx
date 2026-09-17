import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';


const TONES = {
  ink: 'text-ink',
  field: 'text-field',
  stamp: 'text-stamp',
  pencil: 'text-pencil',
} as const;

export type FigureTone = keyof typeof TONES;

type FigureProps = {
  
  value: ReactNode;
  
  label: string;
  
  unit?: string;
  tone?: FigureTone;
  className?: string;
};

export function Figure({ value, label, unit, tone = 'ink', className }: FigureProps) {
  return (
    <div className={cn('flex flex-col gap-1 border-t border-rule-strong pt-1.5', className)}>
      <span className={cn('figure text-[1.5rem] leading-none font-bold', TONES[tone])}>
        {value}
        {unit ? <span className="ml-1 text-[0.75rem] font-normal">{unit}</span> : null}
      </span>
      <span className="plate text-[0.6875rem] text-ink-3">{label}</span>
    </div>
  );
}


export function FigureRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-stretch gap-x-6 gap-y-3', className)}>{children}</div>
  );
}
