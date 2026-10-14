import * as React from 'react';
import { cn } from '@/lib/cn';


export interface SegmentedOption<T extends string> {
  
  value: T;
  
  label: string;
  
  icon?: React.ReactNode;
}

export interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  
  label: string;
  
  size?: 'sm' | 'md';
  className?: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
  className,
}: SegmentedProps<T>) {
  
  
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);

  
  const move = (index: number, delta: number) => {
    const next = (index + delta + options.length) % options.length;
    const option = options[next];
    if (!option) return;
    onChange(option.value);
    buttons.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        'flex w-fit max-w-full flex-wrap gap-1 rounded-lg border border-border bg-surface-2 p-1',
        className,
      )}
    >
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              
              
              if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                event.preventDefault();
                move(index, 1);
              } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                event.preventDefault();
                move(index, -1);
              } else if (event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                const next = event.key === 'Home' ? 0 : options.length - 1;
                const option = options[next];
                if (!option) return;
                onChange(option.value);
                buttons.current[next]?.focus();
              }
            }}
            className={cn(
              'flex items-center gap-1.5 rounded-md font-medium transition-colors',
              
              
              'min-h-8',
              size === 'sm' ? 'px-3 py-1 text-[13px]' : 'px-4 py-1.5 text-sm',
              active ? 'bg-surface text-ink shadow-[var(--shadow-1)]' : 'text-ink-2 hover:text-ink',
            )}
          >
            {option.icon ? (
              <span aria-hidden="true" className="[&_svg]:size-4">
                {option.icon}
              </span>
            ) : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
