import { CaretDown } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';


export interface SelectOption {
  
  value: string;
  label: string;
}

export interface SelectProps {
  
  label: string;
  
  labelHidden?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  disabled?: boolean;
  className?: string;
}

export function Select({
  label,
  labelHidden = false,
  value,
  onValueChange,
  options,
  disabled = false,
  className,
}: SelectProps) {
  return (
    
    <label
      className={cn(
        'flex w-fit flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-2',
        disabled && 'opacity-60',
        className,
      )}
    >
      {labelHidden ? <span className="sr-only">{label}</span> : label}
      <span className="relative max-w-full">
        <select
          value={value}
          disabled={disabled}
          onChange={(event) => onValueChange(event.target.value)}
          
          
          className="h-control-md w-full appearance-none rounded-md border border-border-strong bg-surface-2 pr-8 pl-2.5 text-sm text-ink transition-colors focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        <CaretDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-ink-3"
        />
      </span>
    </label>
  );
}
