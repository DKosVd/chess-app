import { Monitor, Moon, Sun, type Icon as PhosphorIcon } from '@phosphor-icons/react';
import { Tooltip } from '@/components/ui/tooltip';
import { useThemeStore } from '@/features/theme/hooks/theme-store';
import { THEME_CHOICES, type ThemeChoice } from '@/features/theme/utils/theme-mode';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const SHORT: Record<ThemeChoice, string> = {
  system: STR.theme.short.system,
  light: STR.theme.short.light,
  dark: STR.theme.short.dark,
};

const FULL: Record<ThemeChoice, string> = {
  system: STR.theme.system,
  light: STR.theme.light,
  dark: STR.theme.dark,
};


const ICONS: Record<ThemeChoice, PhosphorIcon> = {
  system: Monitor,
  light: Sun,
  dark: Moon,
};

export function ThemeSwitch({
  vertical = false,
  className,
}: {
  
  vertical?: boolean;
  className?: string;
}) {
  
  
  const choice = useThemeStore((state) => state.choice);
  const setChoice = useThemeStore((state) => state.setChoice);

  return (
    <div
      role="group"
      aria-label={STR.theme.label}
      className={cn(
        'flex items-center gap-0.5 rounded-full border border-border bg-surface-2 p-0.5',
        vertical && 'flex-col',
        className,
      )}
    >
      {THEME_CHOICES.map((value) => {
        const isActive = value === choice;
        const Icon = ICONS[value];
        const button = (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            
            aria-label={vertical ? FULL[value] : undefined}
            onClick={() => setChoice(value)}
            className={cn(
              'flex items-center justify-center rounded-full transition-colors',
              
              
              vertical ? 'size-11' : 'min-h-8 px-2.5 py-1 text-xs font-medium',
              isActive
                ? 'bg-surface text-ink shadow-[var(--shadow-1)]'
                : 'text-ink-3 hover:text-ink',
            )}
          >
            {vertical ? <Icon aria-hidden="true" className="size-4" /> : SHORT[value]}
          </button>
        );
        
        
        
        return vertical ? (
          button
        ) : (
          <Tooltip key={value} label={FULL[value]}>
            {button}
          </Tooltip>
        );
      })}
    </div>
  );
}
